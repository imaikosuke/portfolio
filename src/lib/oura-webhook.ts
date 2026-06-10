import { kv } from "@vercel/kv";

import type { OuraDailyReadiness } from "./oura";

export type WebhookEventType = "create" | "update" | "delete";

export type WebhookSubscription = {
  id: string;
  callback_url: string;
  event_type: WebhookEventType;
  data_type: string;
  expiration_time: string;
  created_at?: string;
  last_renewed_at?: string;
};

type WebhookSubscriptionResponse = {
  id: string;
  callback_url: string;
  event_type: WebhookEventType;
  data_type: string;
  expiration_time: string;
};

export const READINESS_WEBHOOK_EVENT_TYPES = ["create", "update"] as const;
export type ReadinessWebhookEventType =
  (typeof READINESS_WEBHOOK_EVENT_TYPES)[number];

type WebhookSubscriptionsStore = Partial<
  Record<ReadinessWebhookEventType, WebhookSubscription>
>;

const WEBHOOK_SUBSCRIPTIONS_KEY = "oura:webhook:subscriptions";
const LEGACY_WEBHOOK_SUBSCRIPTION_KEY = "oura:webhook:subscription";
const DAILY_READINESS_KEY_PREFIX = "oura:daily_readiness";
const LATEST_READINESS_KEY = "oura:daily_readiness:latest";
const READINESS_TTL = 7 * 24 * 60 * 60; // 7 days in seconds
const DEFAULT_TIMEZONE = "Asia/Tokyo";

function getWebhookCredentials(): {
  clientId: string;
  clientSecret: string;
  verificationToken: string;
  baseUrl: string;
  callbackUrl: string;
} | null {
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;
  const verificationToken = process.env.OURA_WEBHOOK_VERIFICATION_TOKEN;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  if (!clientId || !clientSecret || !verificationToken || !baseUrl) {
    return null;
  }

  return {
    clientId,
    clientSecret,
    verificationToken,
    baseUrl,
    callbackUrl: `${baseUrl}/api/oura/webhook/event`,
  };
}

async function saveWebhookSubscriptions(
  subscriptions: WebhookSubscriptionsStore,
): Promise<void> {
  await kv.set(WEBHOOK_SUBSCRIPTIONS_KEY, subscriptions);
}

async function migrateLegacySubscription(): Promise<WebhookSubscriptionsStore> {
  try {
    const legacy = await kv.get<WebhookSubscription>(
      LEGACY_WEBHOOK_SUBSCRIPTION_KEY,
    );

    if (!legacy) {
      return {};
    }

    const subscriptions: WebhookSubscriptionsStore = {};

    if (legacy.event_type === "create" || legacy.event_type === "update") {
      subscriptions[legacy.event_type] = legacy;
    }

    await saveWebhookSubscriptions(subscriptions);
    await kv.del(LEGACY_WEBHOOK_SUBSCRIPTION_KEY);

    return subscriptions;
  } catch (error) {
    console.error("Failed to migrate legacy webhook subscription:", error);
    return {};
  }
}

/**
 * Creates a webhook subscription for daily readiness events.
 */
export async function createWebhookSubscription(
  eventType: ReadinessWebhookEventType,
): Promise<WebhookSubscriptionResponse | null> {
  const credentials = getWebhookCredentials();

  if (!credentials) {
    console.error(
      "Missing required environment variables for webhook subscription",
    );
    return null;
  }

  try {
    const response = await fetch(
      "https://api.ouraring.com/v2/webhook/subscription",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": credentials.clientId,
          "x-client-secret": credentials.clientSecret,
        },
        body: JSON.stringify({
          callback_url: credentials.callbackUrl,
          verification_token: credentials.verificationToken,
          event_type: eventType,
          data_type: "daily_readiness",
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `Failed to create webhook subscription (${eventType}): ${response.status} ${response.statusText}`,
        errorText,
      );
      return null;
    }

    const data = (await response.json()) as WebhookSubscriptionResponse;
    const subscriptions = await getWebhookSubscriptions();
    const subscriptionData: WebhookSubscription = {
      ...data,
      created_at: new Date().toISOString(),
    };

    subscriptions[eventType] = subscriptionData;
    await saveWebhookSubscriptions(subscriptions);

    return data;
  } catch (error) {
    console.error(
      `Failed to create webhook subscription (${eventType}):`,
      error,
    );
    return null;
  }
}

/**
 * Creates create/update webhook subscriptions for daily readiness.
 */
export async function createAllWebhookSubscriptions(): Promise<{
  create: WebhookSubscriptionResponse | null;
  update: WebhookSubscriptionResponse | null;
}> {
  const [create, update] = await Promise.all([
    createWebhookSubscription("create"),
    createWebhookSubscription("update"),
  ]);

  return { create, update };
}

/**
 * Gets all webhook subscriptions from KV.
 */
export async function getWebhookSubscriptions(): Promise<WebhookSubscriptionsStore> {
  try {
    const subscriptions = await kv.get<WebhookSubscriptionsStore>(
      WEBHOOK_SUBSCRIPTIONS_KEY,
    );

    if (subscriptions && Object.keys(subscriptions).length > 0) {
      return subscriptions;
    }

    return await migrateLegacySubscription();
  } catch (error) {
    console.error("Failed to get webhook subscriptions from KV:", error);
    return {};
  }
}

/**
 * Gets a single webhook subscription by event type.
 */
export async function getWebhookSubscriptionByEventType(
  eventType: ReadinessWebhookEventType,
): Promise<WebhookSubscription | null> {
  const subscriptions = await getWebhookSubscriptions();
  return subscriptions[eventType] ?? null;
}

/**
 * Gets the first available webhook subscription.
 * Kept for backward compatibility.
 */
export async function getWebhookSubscription(): Promise<WebhookSubscription | null> {
  const subscriptions = await getWebhookSubscriptions();

  return subscriptions.update ?? subscriptions.create ?? null;
}

/**
 * Gets all configured webhook subscriptions as an array.
 */
export async function getWebhookSubscriptionList(): Promise<
  WebhookSubscription[]
> {
  const subscriptions = await getWebhookSubscriptions();
  return READINESS_WEBHOOK_EVENT_TYPES.flatMap((eventType) => {
    const subscription = subscriptions[eventType];
    return subscription ? [subscription] : [];
  });
}

export function getDaysUntilExpiry(expirationTime: string): number {
  const expiresAt = new Date(expirationTime);
  const now = new Date();
  return Math.ceil(
    (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );
}

export function getSubscriptionStatus(daysUntilExpiry: number): {
  is_active: boolean;
  days_until_expiry: number;
  status: "active" | "expiring_soon" | "expired";
} {
  const isActive = daysUntilExpiry > 0;

  return {
    is_active: isActive,
    days_until_expiry: isActive ? daysUntilExpiry : 0,
    status: isActive
      ? daysUntilExpiry < 7
        ? "expiring_soon"
        : "active"
      : "expired",
  };
}

/**
 * Renews the webhook subscription to extend its expiration date.
 */
export async function renewWebhookSubscription(
  subscriptionId: string,
): Promise<boolean> {
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("Missing required environment variables for webhook renewal");
    return false;
  }

  try {
    const response = await fetch(
      `https://api.ouraring.com/v2/webhook/subscription/renew/${subscriptionId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": clientId,
          "x-client-secret": clientSecret,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `Failed to renew webhook subscription: ${response.status} ${response.statusText}`,
        errorText,
      );
      return false;
    }

    const data = (await response.json()) as WebhookSubscriptionResponse;
    const subscriptions = await getWebhookSubscriptions();
    const eventType = READINESS_WEBHOOK_EVENT_TYPES.find(
      (type) => subscriptions[type]?.id === subscriptionId,
    );

    if (eventType && subscriptions[eventType]) {
      subscriptions[eventType] = {
        ...subscriptions[eventType],
        expiration_time: data.expiration_time,
        last_renewed_at: new Date().toISOString(),
      };
      await saveWebhookSubscriptions(subscriptions);
    }

    return true;
  } catch (error) {
    console.error("Failed to renew webhook subscription:", error);
    return false;
  }
}

/**
 * Deletes a webhook subscription.
 */
export async function deleteWebhookSubscription(
  subscriptionId: string,
): Promise<boolean> {
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error(
      "Missing required environment variables for webhook deletion",
    );
    return false;
  }

  try {
    const response = await fetch(
      `https://api.ouraring.com/v2/webhook/subscription/${subscriptionId}`,
      {
        method: "DELETE",
        headers: {
          "x-client-id": clientId,
          "x-client-secret": clientSecret,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `Failed to delete webhook subscription: ${response.status} ${response.statusText}`,
        errorText,
      );
      return false;
    }

    const subscriptions = await getWebhookSubscriptions();
    const eventType = READINESS_WEBHOOK_EVENT_TYPES.find(
      (type) => subscriptions[type]?.id === subscriptionId,
    );

    if (eventType) {
      delete subscriptions[eventType];
      await saveWebhookSubscriptions(subscriptions);
    }

    return true;
  } catch (error) {
    console.error("Failed to delete webhook subscription:", error);
    return false;
  }
}

/**
 * Deletes all configured webhook subscriptions.
 */
export async function deleteAllWebhookSubscriptions(): Promise<{
  deleted: WebhookSubscription[];
  failed: WebhookSubscription[];
}> {
  const subscriptions = await getWebhookSubscriptionList();
  const deleted: WebhookSubscription[] = [];
  const failed: WebhookSubscription[] = [];

  for (const subscription of subscriptions) {
    const success = await deleteWebhookSubscription(subscription.id);
    if (success) {
      deleted.push(subscription);
    } else {
      failed.push(subscription);
    }
  }

  return { deleted, failed };
}

/**
 * Verifies the webhook verification token.
 */
export function verifyWebhookToken(receivedToken: string): boolean {
  const expectedToken = process.env.OURA_WEBHOOK_VERIFICATION_TOKEN;
  if (!expectedToken) {
    console.error("OURA_WEBHOOK_VERIFICATION_TOKEN is not set");
    return false;
  }
  return receivedToken === expectedToken;
}

/**
 * Returns the local date string (YYYY-MM-DD) for the configured timezone.
 */
export function getLocalDateString(timeZone = DEFAULT_TIMEZONE): string {
  return new Date().toLocaleDateString("en-CA", { timeZone });
}

/**
 * Checks whether a date string matches today's local date.
 */
export function isTodayDate(
  dateString: string,
  timeZone = DEFAULT_TIMEZONE,
): boolean {
  return dateString === getLocalDateString(timeZone);
}

/**
 * Saves readiness data to KV.
 */
export async function saveReadinessToKV(
  data: OuraDailyReadiness,
): Promise<void> {
  try {
    const dateKey = `${DAILY_READINESS_KEY_PREFIX}:${data.day}`;

    await kv.set(dateKey, data, { ex: READINESS_TTL });
    await kv.set(LATEST_READINESS_KEY, data.day, { ex: READINESS_TTL });
  } catch (error) {
    console.error("Failed to save readiness data to KV:", error);
    throw error;
  }
}

/**
 * Gets readiness data for a specific date from KV.
 */
export async function getReadinessFromKV(
  date: string,
): Promise<OuraDailyReadiness | null> {
  try {
    const dateKey = `${DAILY_READINESS_KEY_PREFIX}:${date}`;
    const data = await kv.get<OuraDailyReadiness>(dateKey);
    return data;
  } catch (error) {
    console.error(`Failed to get readiness data from KV for ${date}:`, error);
    return null;
  }
}

/**
 * Gets the latest readiness date from KV.
 */
export async function getLatestReadinessDate(): Promise<string | null> {
  try {
    const date = await kv.get<string>(LATEST_READINESS_KEY);
    return date;
  } catch (error) {
    console.error("Failed to get latest readiness date from KV:", error);
    return null;
  }
}
