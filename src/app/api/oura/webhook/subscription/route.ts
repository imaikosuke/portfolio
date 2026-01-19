import { NextResponse } from "next/server";
import { getWebhookSubscription } from "@/lib/oura-webhook";

export async function GET() {
  try {
    const subscription = await getWebhookSubscription();

    if (!subscription) {
      return NextResponse.json({
        success: true,
        subscription: null,
        is_active: false,
        message: "No webhook subscription found",
      });
    }

    // Calculate days until expiration
    const expiresAt = new Date(subscription.expiration_time);
    const now = new Date();
    const daysUntilExpiry = Math.ceil(
      (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    const isActive = daysUntilExpiry > 0;

    return NextResponse.json({
      success: true,
      subscription: {
        id: subscription.id,
        callback_url: subscription.callback_url,
        event_type: subscription.event_type,
        data_type: subscription.data_type,
        expiration_time: subscription.expiration_time,
        created_at: subscription.created_at,
        last_renewed_at: subscription.last_renewed_at,
      },
      is_active: isActive,
      days_until_expiry: isActive ? daysUntilExpiry : 0,
      status: isActive
        ? daysUntilExpiry < 7
          ? "expiring_soon"
          : "active"
        : "expired",
    });
  } catch (error) {
    console.error("Error in webhook subscription endpoint:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
