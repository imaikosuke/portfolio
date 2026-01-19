import crypto from "crypto";
import type { OuraDailyReadiness } from "@/lib/oura";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { saveReadinessToKV, verifyWebhookToken } from "@/lib/oura-webhook";

type WebhookEventPayload = {
  event_type: "create" | "update" | "delete";
  data_type: string;
  object_id: string;
  event_time: string;
  user_id: string;
};

/**
 * Webhook verification endpoint (GET).
 * Called by Oura during subscription creation to verify the endpoint.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const verificationToken = searchParams.get("verification_token");
    const challenge = searchParams.get("challenge");

    if (!verificationToken || !challenge) {
      console.error("[Webhook] Missing verification_token or challenge");
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 },
      );
    }

    // Verify the token matches our expected token
    if (!verifyWebhookToken(verificationToken)) {
      const ip = request.headers.get("x-forwarded-for") ?? "unknown";
      console.error("[Webhook] Invalid verification token from:", ip);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Return the challenge as required by Oura
    return NextResponse.json({ challenge });
  } catch (error) {
    console.error("[Webhook] Error in verification endpoint:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

/**
 * Webhook event endpoint (POST).
 * Receives webhook events from Oura when data is updated.
 */
export async function POST(request: NextRequest) {
  try {
    // Check content length to prevent large payloads
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength) > 10240) {
      console.error("[Webhook] Payload too large:", contentLength);
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    // Get body as text for signature verification
    const bodyText = await request.text();
    const body = JSON.parse(bodyText) as WebhookEventPayload;

    // Verify HMAC signature for security (recommended by Oura)
    const signature = request.headers.get("x-oura-signature");
    const timestamp = request.headers.get("x-oura-timestamp");
    const clientSecret = process.env.OURA_CLIENT_SECRET;

    if (signature && timestamp && clientSecret) {
      const hmac = crypto.createHmac("sha256", clientSecret);
      hmac.update(timestamp + bodyText);
      const calculatedSignature = hmac.digest("hex").toUpperCase();

      if (calculatedSignature !== signature) {
        const ip = request.headers.get("x-forwarded-for") ?? "unknown";
        console.error("[Webhook] Invalid HMAC signature from:", ip);
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else {
      console.warn(
        "[Webhook] No HMAC signature provided, skipping verification",
      );
    }

    // Check data type - only process daily_readiness
    if (body.data_type !== "daily_readiness") {
      return NextResponse.json({ success: true });
    }

    // Check event type - only process updates
    if (body.event_type !== "update") {
      return NextResponse.json({ success: true });
    }

    // Fetch the actual data from Oura API using the object_id
    // This is done asynchronously to respond quickly (under 10 seconds)
    // as recommended by Oura
    fetchAndSaveReadinessData(body.object_id).catch((error) => {
      console.error("[Webhook] Failed to fetch readiness data:", error);
    });

    // Respond quickly to acknowledge receipt
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Webhook] Error processing event:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

/**
 * Fetches readiness data from Oura API and saves to KV.
 * Called asynchronously after webhook event is received.
 */
async function fetchAndSaveReadinessData(objectId: string): Promise<void> {
  try {
    // Import dynamically to avoid circular dependencies
    const { getAccessToken } = await import("@/lib/oura");

    const accessToken = await getAccessToken();
    if (!accessToken) {
      throw new Error("Failed to get access token");
    }

    // Fetch the specific readiness document
    const response = await fetch(
      `https://api.ouraring.com/v2/usercollection/daily_readiness/${objectId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch readiness data: ${response.status} ${response.statusText}`,
      );
    }

    const data = (await response.json()) as OuraDailyReadiness;

    // Save to KV
    await saveReadinessToKV(data);

    // Revalidate the home page to reflect new data
    revalidatePath("/");
  } catch (error) {
    console.error("[Webhook] Error fetching readiness data:", error);
    throw error;
  }
}
