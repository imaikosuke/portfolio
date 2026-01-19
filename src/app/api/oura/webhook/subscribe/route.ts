import { NextResponse } from "next/server";
import { createWebhookSubscription } from "@/lib/oura-webhook";

export async function POST() {
  try {
    const subscription = await createWebhookSubscription();

    if (!subscription) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create webhook subscription",
          details:
            "Check that OURA_CLIENT_ID, OURA_CLIENT_SECRET, OURA_WEBHOOK_VERIFICATION_TOKEN, and NEXT_PUBLIC_BASE_URL are set correctly.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription.id,
        callback_url: subscription.callback_url,
        event_type: subscription.event_type,
        data_type: subscription.data_type,
        expiration_time: subscription.expiration_time,
      },
      message: "Webhook subscription created successfully",
    });
  } catch (error) {
    console.error("Error in webhook subscribe endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
