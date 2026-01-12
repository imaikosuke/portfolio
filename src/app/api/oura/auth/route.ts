import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getOuraAuthUrl } from "@/lib/oura";

export async function GET() {
  try {
    // Generate a random state for CSRF protection
    const state = crypto.randomUUID();

    // Store state in cookie for verification in callback
    const cookieStore = await cookies();
    cookieStore.set("oura_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 10, // 10 minutes
    });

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
