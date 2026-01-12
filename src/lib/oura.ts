import { connection } from "next/server";
import { kv } from "@vercel/kv";

export type OuraDailyReadiness = {
  id: string;
  day: string;
  score: number | null;
  timestamp: string;
};

type OuraResponse<T> = {
  data: T[];
  next_token?: string | null;
};

type OuraTokenResponse = {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
};

const REFRESH_TOKEN_KEY = "oura:refresh_token";

/**
 * Gets the current refresh token from Vercel KV or environment variables.
 */
async function getRefreshToken(): Promise<string | null> {
  await connection();
  try {
    // Try to get from KV first
    const kvToken = await kv.get<string>(REFRESH_TOKEN_KEY);
    if (kvToken) {
      return kvToken;
    }
  } catch (error) {
    console.error("Failed to get Oura refresh token from KV:", error);
  }

  // Fallback to environment variable
  return process.env.OURA_REFRESH_TOKEN ?? null;
}

/**
 * Saves a new refresh token to Vercel KV.
 */
export async function saveRefreshToken(token: string): Promise<void> {
  await connection();
  try {
    await kv.set(REFRESH_TOKEN_KEY, token);
  } catch (error) {
    console.error("Failed to save Oura refresh token to KV:", error);
  }
}

// In-memory cache for access token
let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;

/**
 * Gets a valid access token using the refresh token.
 * Caches the token until it expires.
 */
async function getAccessToken(): Promise<string | null> {
  await connection();
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;
  const refreshToken = await getRefreshToken();

  if (!clientId || !clientSecret || !refreshToken) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "Oura OAuth credentials not set. Required: OURA_CLIENT_ID, OURA_CLIENT_SECRET, (OURA_REFRESH_TOKEN env or KV)",
      );
    }
    return null;
  }

  // Return cached token if still valid (with 5 min buffer)
  const now = Date.now();
  if (cachedAccessToken && tokenExpiresAt > now + 5 * 60 * 1000) {
    return cachedAccessToken;
  }

  try {
    const response = await fetch("https://api.ouraring.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
        client_id: clientId,
        client_secret: clientSecret,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        `Oura token refresh failed: ${response.status} ${response.statusText}`,
      );
      return null;
    }

    const data = (await response.json()) as OuraTokenResponse;
    cachedAccessToken = data.access_token;
    tokenExpiresAt = now + data.expires_in * 1000;

    // Save the new refresh token (single-use)
    await saveRefreshToken(data.refresh_token);

    return cachedAccessToken;
  } catch (error) {
    console.error("Failed to refresh Oura access token:", error);
    return null;
  }
}

/**
 * Fetches the daily readiness score from Oura API V2.
 * Uses OAuth2 refresh token flow to get access token.
 */
export async function fetchDailyReadiness(): Promise<{ score: number | null }> {
  const token = await getAccessToken();

  if (!token) {
    return { score: null };
  }

  // Get date range (today and past 3 days to ensure we get the latest available score)
  const now = new Date();
  const endDate = now.toISOString().split("T")[0];
  const startDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const url = `https://api.ouraring.com/v2/usercollection/daily_readiness?start_date=${startDate}&end_date=${endDate}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      next: {
        revalidate: 43200, // 12 hours
      },
    });

    if (!response.ok) {
      console.error(
        `Oura API error: ${response.status} ${response.statusText}`,
      );
      return { score: null };
    }

    const data = (await response.json()) as OuraResponse<OuraDailyReadiness>;

    if (!data.data || data.data.length === 0) {
      return { score: null };
    }

    // Sort by day descending and get the latest score
    const sorted = data.data.sort(
      (a, b) => new Date(b.day).getTime() - new Date(a.day).getTime(),
    );
    const latest = sorted[0];

    return { score: latest?.score ?? null };
  } catch (error) {
    console.error("Failed to fetch Oura data:", error);
    return { score: null };
  }
}

/**
 * Builds the Oura OAuth authorization URL.
 */
export function getOuraAuthUrl(state: string): string {
  const clientId = process.env.OURA_CLIENT_ID;
  const redirectUri = process.env.OURA_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    throw new Error("OURA_CLIENT_ID and OURA_REDIRECT_URI must be set");
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "daily",
    state,
  });

  return `https://cloud.ouraring.com/oauth/authorize?${params.toString()}`;
}

/**
 * Exchanges an authorization code for tokens.
 */
export async function exchangeCodeForTokens(
  code: string,
): Promise<OuraTokenResponse | null> {
  await connection();
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;
  const redirectUri = process.env.OURA_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    throw new Error(
      "OURA_CLIENT_ID, OURA_CLIENT_SECRET, and OURA_REDIRECT_URI must be set",
    );
  }

  try {
    const response = await fetch("https://api.ouraring.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        `Oura token exchange failed: ${response.status} ${response.statusText}`,
      );
      return null;
    }

    return (await response.json()) as OuraTokenResponse;
  } catch (error) {
    console.error("Failed to exchange Oura auth code:", error);
    return null;
  }
}
