import type {
  ReadinessWebhookEventType,
  WebhookSubscription,
} from "@/lib/oura-webhook";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  createWebhookSubscription,
  deleteWebhookSubscription,
  getDaysUntilExpiry,
  getWebhookSubscriptionList,
  READINESS_WEBHOOK_EVENT_TYPES,
  renewWebhookSubscription,
} from "@/lib/oura-webhook";

type SubscriptionActionResult = {
  event_type: ReadinessWebhookEventType;
  action: "renewed" | "recreated" | "created" | "skipped";
  days_until_expiry?: number;
  success: boolean;
};

async function recreateSubscription(
  subscription: WebhookSubscription,
): Promise<boolean> {
  if (
    subscription.event_type !== "create" &&
    subscription.event_type !== "update"
  ) {
    return false;
  }

  await deleteWebhookSubscription(subscription.id);
  const recreated = await createWebhookSubscription(subscription.event_type);
  return recreated !== null;
}

async function ensureSubscription(
  eventType: ReadinessWebhookEventType,
): Promise<SubscriptionActionResult> {
  const created = await createWebhookSubscription(eventType);

  return {
    event_type: eventType,
    action: "created",
    success: created !== null,
  };
}

function isReadinessWebhookEventType(
  eventType: WebhookSubscription["event_type"],
): eventType is ReadinessWebhookEventType {
  return eventType === "create" || eventType === "update";
}

async function processSubscription(
  subscription: WebhookSubscription,
): Promise<SubscriptionActionResult | null> {
  if (!isReadinessWebhookEventType(subscription.event_type)) {
    return null;
  }

  const eventType = subscription.event_type;
  const daysUntilExpiry = getDaysUntilExpiry(subscription.expiration_time);

  if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
    const renewed = await renewWebhookSubscription(subscription.id);

    if (renewed) {
      return {
        event_type: eventType,
        action: "renewed",
        days_until_expiry: daysUntilExpiry,
        success: true,
      };
    }

    const recreated = await recreateSubscription(subscription);

    return {
      event_type: eventType,
      action: "recreated",
      days_until_expiry: daysUntilExpiry,
      success: recreated,
    };
  }

  if (daysUntilExpiry <= 0) {
    const recreated = await recreateSubscription(subscription);

    return {
      event_type: eventType,
      action: "recreated",
      days_until_expiry: daysUntilExpiry,
      success: recreated,
    };
  }

  return {
    event_type: eventType,
    action: "skipped",
    days_until_expiry: daysUntilExpiry,
    success: true,
  };
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error("[Cron] CRON_SECRET is not configured");
      return NextResponse.json(
        { error: "Server misconfiguration" },
        { status: 500 },
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error("[Cron] Unauthorized cron request");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscriptions = await getWebhookSubscriptionList();
    const results: SubscriptionActionResult[] = [];

    for (const subscription of subscriptions) {
      const result = await processSubscription(subscription);
      if (result) {
        results.push(result);
      }
    }

    const configuredEventTypes = new Set(
      subscriptions.map((subscription) => subscription.event_type),
    );

    for (const eventType of READINESS_WEBHOOK_EVENT_TYPES) {
      if (!configuredEventTypes.has(eventType)) {
        results.push(await ensureSubscription(eventType));
      }
    }

    const failed = results.filter((result) => !result.success);

    if (failed.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "One or more webhook subscription actions failed",
          results,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Webhook subscriptions checked",
      results,
    });
  } catch (error) {
    console.error("[Cron] Error in webhook renewal cron:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
