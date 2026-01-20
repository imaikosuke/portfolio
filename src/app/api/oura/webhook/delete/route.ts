import { NextResponse } from "next/server";
import {
  deleteWebhookSubscription,
  getWebhookSubscription,
} from "@/lib/oura-webhook";

export async function POST() {
  try {
    const subscription = await getWebhookSubscription();

    if (!subscription) {
      return NextResponse.json(
        {
          success: false,
          error: "No webhook subscription found to delete",
        },
        { status: 404 },
      );
    }

    const success = await deleteWebhookSubscription(subscription.id);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to delete webhook subscription",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Webhook subscription deleted successfully",
      deleted_subscription: {
        id: subscription.id,
        callback_url: subscription.callback_url,
      },
    });
  } catch (error) {
    console.error("Error in webhook delete endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
