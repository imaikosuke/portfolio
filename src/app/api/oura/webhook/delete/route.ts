import { NextResponse } from "next/server";
import {
  deleteAllWebhookSubscriptions,
  getWebhookSubscriptionList,
} from "@/lib/oura-webhook";

export async function POST() {
  try {
    const subscriptions = await getWebhookSubscriptionList();

    if (subscriptions.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No webhook subscriptions found to delete",
        },
        { status: 404 },
      );
    }

    const { deleted, failed } = await deleteAllWebhookSubscriptions();

    if (failed.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to delete one or more webhook subscriptions",
          deleted,
          failed,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Webhook subscriptions deleted successfully",
      deleted_subscriptions: deleted.map((subscription) => ({
        id: subscription.id,
        event_type: subscription.event_type,
        callback_url: subscription.callback_url,
      })),
    });
  } catch (error) {
    console.error("Error in webhook delete endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
