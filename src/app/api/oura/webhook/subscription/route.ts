import { NextResponse } from "next/server";
import {
  getDaysUntilExpiry,
  getSubscriptionStatus,
  getWebhookSubscriptionList,
  READINESS_WEBHOOK_EVENT_TYPES,
} from "@/lib/oura-webhook";

export async function GET() {
  try {
    const subscriptions = await getWebhookSubscriptionList();

    if (subscriptions.length === 0) {
      return NextResponse.json({
        success: true,
        subscriptions: [],
        is_active: false,
        message: "No webhook subscriptions found",
      });
    }

    const subscriptionStatuses = subscriptions.map((subscription) => {
      const daysUntilExpiry = getDaysUntilExpiry(subscription.expiration_time);
      const status = getSubscriptionStatus(daysUntilExpiry);

      return {
        id: subscription.id,
        callback_url: subscription.callback_url,
        event_type: subscription.event_type,
        data_type: subscription.data_type,
        expiration_time: subscription.expiration_time,
        created_at: subscription.created_at,
        last_renewed_at: subscription.last_renewed_at,
        ...status,
      };
    });

    const missingEventTypes = READINESS_WEBHOOK_EVENT_TYPES.filter(
      (eventType) =>
        !subscriptionStatuses.some(
          (subscription) => subscription.event_type === eventType,
        ),
    );

    return NextResponse.json({
      success: true,
      subscriptions: subscriptionStatuses,
      is_active: subscriptionStatuses.every(
        (subscription) => subscription.is_active,
      ),
      missing_event_types: missingEventTypes,
      status: subscriptionStatuses.some(
        (subscription) => subscription.status === "expired",
      )
        ? "expired"
        : subscriptionStatuses.some(
              (subscription) => subscription.status === "expiring_soon",
            )
          ? "expiring_soon"
          : "active",
    });
  } catch (error) {
    console.error("Error in webhook subscription endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
