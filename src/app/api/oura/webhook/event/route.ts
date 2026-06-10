import crypto from "crypto";
import type { OuraDailyReadiness } from "@/lib/oura";
import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { saveReadinessToKV, verifyWebhookToken } from "@/lib/oura-webhook";

type WebhookEventPayload = {
  event_type: "create" | "update" | "delete";
  data_type: string;
  object_id: string;
  event_time: string;
  user_id: string;
};

const READINESS_EVENT_TYPES = new Set(["create", "update"]);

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

    if (!verifyWebhookToken(verificationToken)) {
      const ip = request.headers.get("x-forwarded-for") ?? "unknown";
      console.error("[Webhook] Invalid verification token from:", ip);
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength) > 10240) {
      console.error("[Webhook] Payload too large:", contentLength);
      return NextResponse.json({ error: "Payload too large" }, { status: 413 });
    }

    const bodyText = await request.text();
    const body = JSON.parse(bodyText) as WebhookEventPayload;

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

    if (body.data_type !== "daily_readiness") {
      return NextResponse.json({ success: true });
    }

    if (!READINESS_EVENT_TYPES.has(body.event_type)) {
      return NextResponse.json({ success: true });
    }

    after(async () => {
      try {
        await fetchAndSaveReadinessData(body.object_id);
      } catch (error) {
        console.error("[Webhook] Failed to fetch readiness data:", error);
      }
    });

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
 */
async function fetchAndSaveReadinessData(objectId: string): Promise<void> {
  const { getAccessToken } = await import("@/lib/oura");

  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error("Failed to get access token");
  }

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

  await saveReadinessToKV(data);
  revalidatePath("/");
}
