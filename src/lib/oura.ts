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
const ACCESS_TOKEN_KEY = "oura:access_token";
const ACCESS_TOKEN_EXPIRES_KEY = "oura:access_token_expires_at";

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
  const envToken = process.env.OURA_REFRESH_TOKEN ?? null;
  return envToken;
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

/**
 * Saves access token and its expiration time to Vercel KV.
 */
async function saveAccessToken(
  token: string,
  expiresIn: number,
): Promise<void> {
  await connection();
  try {
    const expiresAt = Date.now() + expiresIn * 1000;
    // Save with TTL slightly shorter than actual expiration
    const ttl = Math.max(expiresIn - 300, 60); // 5 min buffer, minimum 60s
    await kv.set(ACCESS_TOKEN_KEY, token, { ex: ttl });
    await kv.set(ACCESS_TOKEN_EXPIRES_KEY, expiresAt, { ex: ttl });
  } catch (error) {
    console.error("Failed to save Oura access token to KV:", error);
  }
}

/**
 * Gets access token from Vercel KV cache.
 */
async function getCachedAccessToken(): Promise<string | null> {
  await connection();
  try {
    const token = await kv.get<string>(ACCESS_TOKEN_KEY);
    const expiresAt = await kv.get<number>(ACCESS_TOKEN_EXPIRES_KEY);

    if (!token || !expiresAt) {
      return null;
    }

    // Check if token is still valid (with 5 min buffer)
    const now = Date.now();
    if (expiresAt > now + 5 * 60 * 1000) {
      return token;
    }

    return null;
  } catch (error) {
    console.error("Failed to get cached Oura access token from KV:", error);
    return null;
  }
}

/**
 * Clears the cached access token from KV.
 * Useful when the token is invalid and needs to be refreshed.
 */
async function clearAccessTokenCache(): Promise<void> {
  await connection();
  try {
    await kv.del(ACCESS_TOKEN_KEY);
    await kv.del(ACCESS_TOKEN_EXPIRES_KEY);
  } catch (error) {
    console.error("Failed to clear Oura access token cache from KV:", error);
  }
}

/**
 * Gets a valid access token using the refresh token.
 * Caches the token in Vercel KV until it expires.
 */
export async function getAccessToken(): Promise<string | null> {
  await connection();

  // Try to get cached access token from KV first
  const cachedToken = await getCachedAccessToken();
  if (cachedToken) {
    return cachedToken;
  }

  // Need to refresh the token
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;
  const refreshToken = await getRefreshToken();

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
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
      const errorText = await response.text();
      console.error(
        `Oura token refresh failed: ${response.status} ${response.statusText}`,
        errorText,
      );
      return null;
    }

    const data = (await response.json()) as OuraTokenResponse;

    // Save both tokens to KV
    await Promise.all([
      saveAccessToken(data.access_token, data.expires_in),
      saveRefreshToken(data.refresh_token),
    ]);

    return data.access_token;
  } catch (error) {
    console.error("Failed to refresh Oura access token:", error);
    return null;
  }
}

/**
 * Fetches the daily readiness score from Oura API V2.
 * Uses OAuth2 refresh token flow to get access token.
 * Automatically retries with a fresh token if a 401 error occurs.
 */
async function fetchDailyReadinessFromAPI(): Promise<{
  score: number | null;
}> {
  let token = await getAccessToken();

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

    // Handle 401 Unauthorized - token might be invalid
    if (response.status === 401) {
      // Clear cached token and get a fresh one
      await clearAccessTokenCache();
      token = await getAccessToken();

      if (!token) {
        console.error("Failed to refresh access token");
        return { score: null };
      }

      // Retry the request with the new token
      const retryResponse = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (!retryResponse.ok) {
        console.error(
          `Oura API error after retry: ${retryResponse.status} ${retryResponse.statusText}`,
        );
        return { score: null };
      }

      const retryData =
        (await retryResponse.json()) as OuraResponse<OuraDailyReadiness>;

      if (!retryData.data || retryData.data.length === 0) {
        return { score: null };
      }

      const retrySorted = retryData.data.sort(
        (a, b) => new Date(b.day).getTime() - new Date(a.day).getTime(),
      );
      const retryLatest = retrySorted[0];

      return { score: retryLatest?.score ?? null };
    }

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
 * Fetches the daily readiness score.
 * Prioritizes webhook data from KV, falls back to API if data is stale or missing.
 */
export async function fetchDailyReadiness(): Promise<{ score: number | null }> {
  await connection();

  try {
    // Try to get from KV first (webhook data)
    const { getLatestReadinessDate, getReadinessFromKV, isRecentDate } =
      await import("./oura-webhook");

    const latestDate = await getLatestReadinessDate();

    if (latestDate) {
      const data = await getReadinessFromKV(latestDate);

      // If data exists and is recent (within 48 hours), use it
      if (data && isRecentDate(data.day)) {
        return { score: data.score };
      }
    }

    // Fallback to API if no webhook data or data is stale
    return await fetchDailyReadinessFromAPI();
  } catch (error) {
    console.error("Failed to fetch readiness data from KV:", error);
    // Fallback to API on any error
    return await fetchDailyReadinessFromAPI();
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
