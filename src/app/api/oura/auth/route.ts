import { NextResponse } from "next/server";
import { getOuraAuthUrl } from "@/lib/oura";

export async function GET() {
  try {
    // Generate a random state for CSRF protection
    const state = crypto.randomUUID();

    const authUrl = getOuraAuthUrl(state);

    return NextResponse.redirect(authUrl);
  } catch (error) {
    console.error("Failed to initiate Oura OAuth:", error);
    return NextResponse.json(
      { error: "Failed to initiate OAuth" },
      { status: 500 },
    );
  }
}
