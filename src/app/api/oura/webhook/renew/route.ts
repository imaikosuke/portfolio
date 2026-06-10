import { NextResponse } from "next/server";
import {
  getWebhookSubscriptionList,
  renewWebhookSubscription,
} from "@/lib/oura-webhook";

export async function POST() {
  try {
    const subscriptions = await getWebhookSubscriptionList();

    if (subscriptions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No webhook subscriptions found to renew",
        },
        { status: 404 },
      );
    }

    const results = await Promise.all(
      subscriptions.map(async (subscription) => {
        const success = await renewWebhookSubscription(subscription.id);
        return {
          id: subscription.id,
          event_type: subscription.event_type,
          success,
        };
      }),
    );

    const failed = results.filter((result) => !result.success);

    if (failed.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to renew one or more webhook subscriptions",
          results,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      results,
      message: "Webhook subscriptions renewed successfully",
    });
  } catch (error) {
    console.error("Error in webhook renew endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
