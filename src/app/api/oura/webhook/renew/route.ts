import { NextResponse } from "next/server";
import {
  getWebhookSubscription,
  renewWebhookSubscription,
} from "@/lib/oura-webhook";

export async function POST() {
  try {
    const subscription = await getWebhookSubscription();

    if (!subscription) {
      return NextResponse.json(
        {
          success: false,
          error: "No webhook subscription found to renew",
        },
        { status: 404 },
      );
    }

    const success = await renewWebhookSubscription(subscription.id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to renew webhook subscription",
        },
        { status: 500 },
      );
    }

    // Get updated subscription
    const updatedSubscription = await getWebhookSubscription();

    return NextResponse.json({
      success: true,
      subscription: updatedSubscription,
      message: "Webhook subscription renewed successfully",
    });
  } catch (error) {
    console.error("Error in webhook renew endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
