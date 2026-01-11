import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { exchangeCodeForTokens, saveRefreshToken } from "@/lib/oura";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.json(
      { error: `OAuth error: ${error}` },
      { status: 400 },
    );
  }

  // Verify state for CSRF protection
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oura_oauth_state")?.value;
  cookieStore.delete("oura_oauth_state");

  if (!state || state !== savedState) {
    return NextResponse.json(
      { error: "Invalid state parameter" },
      { status: 400 },
    );
  }

  if (!code) {
    return NextResponse.json(
      { error: "Authorization code is missing" },
      { status: 400 },
    );
  }

  try {
    const tokens = await exchangeCodeForTokens(code);

    if (!tokens) {
      return NextResponse.json(
        { error: "Failed to exchange authorization code for tokens" },
        { status: 500 },
      );
    }

    // Save to Vercel KV automatically
    await saveRefreshToken(tokens.refresh_token);

    // Display the refresh token for the user to save as an environment variable
    // In production, you would store this securely
    return new NextResponse(
      `<!DOCTYPE html>
<html>
<head>
  <title>Oura OAuth Success</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; }
    h1 { color: #22c55e; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; word-break: break-all; }
    pre { background: #f1f5f9; padding: 16px; border-radius: 8px; overflow-x: auto; }
    .warning { background: #fef3c7; border: 1px solid #f59e0b; padding: 12px; border-radius: 8px; margin: 16px 0; }
    .info { background: #e0f2fe; border: 1px solid #0ea5e9; padding: 12px; border-radius: 8px; margin: 16px 0; }
  </style>
</head>
<body>
  <h1>Oura OAuth Successful!</h1>
  <div class="info">
    <strong>Success:</strong> The refresh token has been automatically saved to Vercel KV.
  </div>
  <p>For local development, you can also add this to your <code>.env.local</code> file:</p>
  <pre>OURA_REFRESH_TOKEN=${tokens.refresh_token}</pre>
  <div class="warning">
    <strong>Note:</strong> Oura refresh tokens are single-use. The value in KV will be updated automatically when used.
  </div>
</body>
</html>`,
      {
        status: 200,
        headers: {
          "Content-Type": "text/html",
        },
      },
    );
  } catch (error) {
    console.error("Oura OAuth callback error:", error);
    return NextResponse.json(
      { error: "Failed to complete OAuth flow" },
      { status: 500 },
    );
  }
}
