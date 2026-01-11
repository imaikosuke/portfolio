import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { exchangeCodeForTokens } from "@/lib/oura";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error) {
    return NextResponse.json(
      { error: `OAuth error: ${error}` },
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
  </style>
</head>
<body>
  <h1>Oura OAuth Successful!</h1>
  <p>Add the following to your <code>.env.local</code> file:</p>
  <pre>OURA_REFRESH_TOKEN=${tokens.refresh_token}</pre>
  <div class="warning">
    <strong>Important:</strong> This refresh token is shown only once. Copy it now and store it securely.
  </div>
  <p>After adding the environment variable, restart your development server.</p>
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
