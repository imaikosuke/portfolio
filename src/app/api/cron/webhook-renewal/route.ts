import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  createWebhookSubscription,
  deleteWebhookSubscription,
  getWebhookSubscription,
  renewWebhookSubscription,
} from "@/lib/oura-webhook";

export async function GET(request: NextRequest) {
  try {
    // Verify this is coming from Vercel Cron
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    // CRON_SECRET is required for security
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

    const subscription = await getWebhookSubscription();

    if (!subscription) {
      return NextResponse.json({
        success: true,
        message: "No webhook subscription to renew",
      });
    }

    // Calculate days until expiration
    const expiresAt = new Date(subscription.expiration_time);
    const now = new Date();
    const daysUntilExpiry = Math.ceil(
      (expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
    );

    // Renew if expiring within 7 days
    if (daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
      const success = await renewWebhookSubscription(subscription.id);

      if (success) {
        return NextResponse.json({
          success: true,
          message: "Webhook subscription renewed",
          days_until_expiry: daysUntilExpiry,
          renewed: true,
        });
      } else {
        console.error(
          "[Cron] Failed to renew webhook subscription, attempting to recreate",
        );

        // Delete old subscription and create a new one
        await deleteWebhookSubscription(subscription.id);
        const newSubscription = await createWebhookSubscription();

        if (newSubscription) {
          return NextResponse.json({
            success: true,
            message: "Webhook subscription recreated after renewal failure",
            recreated: true,
          });
        } else {
          console.error("[Cron] Failed to recreate webhook subscription");
          return NextResponse.json(
            {
              success: false,
              error: "Failed to recreate subscription after renewal failure",
            },
            { status: 500 },
          );
        }
      }
    }

    // Already expired - recreate subscription
    if (daysUntilExpiry <= 0) {
      console.warn("[Cron] Webhook subscription has expired, recreating...");

      // Delete old subscription and create a new one
      await deleteWebhookSubscription(subscription.id);
      const newSubscription = await createWebhookSubscription();

      if (newSubscription) {
        return NextResponse.json({
          success: true,
          message: "Expired webhook subscription recreated",
          recreated: true,
        });
      } else {
        console.error("[Cron] Failed to recreate expired webhook subscription");
        return NextResponse.json(
          {
            success: false,
            error: "Failed to recreate expired subscription",
          },
          { status: 500 },
        );
      }
    }

    // Not yet time to renew
    return NextResponse.json({
      success: true,
      message: "Webhook subscription is still valid",
      days_until_expiry: daysUntilExpiry,
      renewed: false,
    });
  } catch (error) {
    console.error("[Cron] Error in webhook renewal cron:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 },
    );
  }
}
