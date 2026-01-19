import { connection } from "next/server";
import { kv } from "@vercel/kv";

import type { OuraDailyReadiness } from "./oura";

export type WebhookSubscription = {
  id: string;
  callback_url: string;
  event_type: "create" | "update" | "delete";
  data_type: string;
  expiration_time: string;
  created_at?: string;
  last_renewed_at?: string;
};

type WebhookSubscriptionResponse = {
  id: string;
  callback_url: string;
  event_type: "create" | "update" | "delete";
  data_type: string;
  expiration_time: string;
};

const WEBHOOK_SUBSCRIPTION_KEY = "oura:webhook:subscription";
const DAILY_READINESS_KEY_PREFIX = "oura:daily_readiness";
const LATEST_READINESS_KEY = "oura:daily_readiness:latest";
const READINESS_TTL = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Creates a new webhook subscription for daily readiness updates.
 */
export async function createWebhookSubscription(): Promise<WebhookSubscriptionResponse | null> {
  await connection();

  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;
  const verificationToken = process.env.OURA_WEBHOOK_VERIFICATION_TOKEN;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  if (!clientId || !clientSecret || !verificationToken || !baseUrl) {
    console.error(
      "Missing required environment variables for webhook subscription",
    );
    return null;
  }

  const callbackUrl = `${baseUrl}/api/oura/webhook/event`;

  try {
    const response = await fetch(
      "https://api.ouraring.com/v2/webhook/subscription",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-client-id": clientId,
          "x-client-secret": clientSecret,
        },
        body: JSON.stringify({
          callback_url: callbackUrl,
          verification_token: verificationToken,
          event_type: "update",
          data_type: "daily_readiness",
        }),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `Failed to create webhook subscription: ${response.status} ${response.statusText}`,
        errorText,
      );
      return null;
    }

    const data = (await response.json()) as WebhookSubscriptionResponse;

    // Save subscription to KV
    const subscriptionData: WebhookSubscription = {
      ...data,
      created_at: new Date().toISOString(),
    };
    await kv.set(WEBHOOK_SUBSCRIPTION_KEY, subscriptionData);

    return data;
  } catch (error) {
    console.error("Failed to create webhook subscription:", error);
    return null;
  }
}

/**
 * Gets the current webhook subscription from KV.
 */
export async function getWebhookSubscription(): Promise<WebhookSubscription | null> {
  await connection();
  try {
    const subscription = await kv.get<WebhookSubscription>(
      WEBHOOK_SUBSCRIPTION_KEY,
    );
    return subscription;
  } catch (error) {
    console.error("Failed to get webhook subscription from KV:", error);
    return null;
  }
}

/**
 * Renews the webhook subscription to extend its expiration date.
 */
export async function renewWebhookSubscription(
  subscriptionId: string,
): Promise<boolean> {
  await connection();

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

    // Update subscription in KV
    const currentSubscription = await getWebhookSubscription();
    if (currentSubscription) {
      const updatedSubscription: WebhookSubscription = {
        ...currentSubscription,
        expiration_time: data.expiration_time,
        last_renewed_at: new Date().toISOString(),
      };
      await kv.set(WEBHOOK_SUBSCRIPTION_KEY, updatedSubscription);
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
  await connection();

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

    // Remove from KV
    await kv.del(WEBHOOK_SUBSCRIPTION_KEY);

    return true;
  } catch (error) {
    console.error("Failed to delete webhook subscription:", error);
    return false;
  }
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
 * Saves readiness data to KV.
 */
export async function saveReadinessToKV(
  data: OuraDailyReadiness,
): Promise<void> {
  await connection();
  try {
    const dateKey = `${DAILY_READINESS_KEY_PREFIX}:${data.day}`;

    // Save the readiness data with 7-day TTL
    await kv.set(dateKey, data, { ex: READINESS_TTL });

    // Update latest date reference with 7-day TTL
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
  await connection();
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
  await connection();
  try {
    const date = await kv.get<string>(LATEST_READINESS_KEY);
    return date;
  } catch (error) {
    console.error("Failed to get latest readiness date from KV:", error);
    return null;
  }
}

/**
 * Checks if a date is recent (within last 48 hours).
 */
export function isRecentDate(dateString: string): boolean {
  const date = new Date(dateString);
  const now = new Date();
  const hoursDiff = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
  return hoursDiff <= 48;
}
