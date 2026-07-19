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
const REFRESH_LOCK_KEY = "oura:token_refresh_lock";

/** Lock TTL must cover a slow Oura token endpoint call. */
const REFRESH_LOCK_TTL_SECONDS = 15;
/** How long waiters poll for a token written by the lock holder. */
const LOCK_WAIT_ATTEMPTS = 10;
const LOCK_WAIT_INTERVAL_MS = 200;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Gets the current refresh token from Vercel KV or environment variables.
 */
async function getRefreshToken(): Promise<string | null> {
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
 * Acquires a short-lived distributed lock for refresh-token rotation.
 * Oura refresh tokens are single-use, so concurrent refreshes can invalidate the chain.
 */
async function acquireRefreshLock(): Promise<boolean> {
  try {
    const result = await kv.set(REFRESH_LOCK_KEY, "1", {
      nx: true,
      ex: REFRESH_LOCK_TTL_SECONDS,
    });
    return result === "OK";
  } catch (error) {
    console.error("Failed to acquire Oura token refresh lock:", error);
    // If the lock backend is unavailable, allow a single refresh attempt.
    return true;
  }
}

async function releaseRefreshLock(): Promise<void> {
  try {
    await kv.del(REFRESH_LOCK_KEY);
  } catch (error) {
    console.error("Failed to release Oura token refresh lock:", error);
  }
}

/**
 * Waits for another instance to finish refreshing and publish an access token.
 */
async function waitForCachedAccessToken(): Promise<string | null> {
  for (let attempt = 0; attempt < LOCK_WAIT_ATTEMPTS; attempt++) {
    await sleep(LOCK_WAIT_INTERVAL_MS);
    const token = await getCachedAccessToken();
    if (token) {
      return token;
    }
  }
  return null;
}

/**
 * Saves a new refresh token to Vercel KV.
 */
export async function saveRefreshToken(token: string): Promise<void> {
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
  try {
    await kv.del(ACCESS_TOKEN_KEY);
    await kv.del(ACCESS_TOKEN_EXPIRES_KEY);
  } catch (error) {
    console.error("Failed to clear Oura access token cache from KV:", error);
  }
}

/**
 * Exchanges the current refresh token for a new access token.
 * On failure, re-reads KV once in case another instance already rotated tokens.
 */
async function refreshAccessTokenWithOura(): Promise<string | null> {
  const clientId = process.env.OURA_CLIENT_ID;
  const clientSecret = process.env.OURA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  let refreshToken = await getRefreshToken();
  if (!refreshToken) {
    return null;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt > 0) {
      // Another request may have rotated the single-use refresh token.
      await sleep(LOCK_WAIT_INTERVAL_MS);
      const cachedAfterFailure = await getCachedAccessToken();
      if (cachedAfterFailure) {
        return cachedAfterFailure;
      }

      try {
        const latestRefreshToken = await kv.get<string>(REFRESH_TOKEN_KEY);
        if (!latestRefreshToken || latestRefreshToken === refreshToken) {
          return null;
        }
        refreshToken = latestRefreshToken;
      } catch (error) {
        console.error(
          "Failed to re-read Oura refresh token after refresh failure:",
          error,
        );
        return null;
      }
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
        continue;
      }

      const data = (await response.json()) as OuraTokenResponse;

      await Promise.all([
        saveAccessToken(data.access_token, data.expires_in),
        saveRefreshToken(data.refresh_token),
      ]);

      return data.access_token;
    } catch (error) {
      console.error("Failed to refresh Oura access token:", error);
    }
  }

  return null;
}

/**
 * Gets a valid access token using the refresh token.
 * Serializes refresh via a KV lock so concurrent requests cannot burn a
 * single-use Oura refresh token.
 */
export async function getAccessToken(): Promise<string | null> {
  const cachedToken = await getCachedAccessToken();
  if (cachedToken) {
    return cachedToken;
  }

  const acquiredLock = await acquireRefreshLock();
  if (!acquiredLock) {
    const waitedToken = await waitForCachedAccessToken();
    if (waitedToken) {
      return waitedToken;
    }

    // Lock holder may have failed or timed out; try to take over once.
    const acquiredAfterWait = await acquireRefreshLock();
    if (!acquiredAfterWait) {
      return await waitForCachedAccessToken();
    }
  }

  try {
    const cachedAfterLock = await getCachedAccessToken();
    if (cachedAfterLock) {
      return cachedAfterLock;
    }

    return await refreshAccessTokenWithOura();
  } finally {
    await releaseRefreshLock();
  }
}

/**
 * Fetches the daily readiness score from Oura API V2.
 * Uses OAuth2 refresh token flow to get access token.
 * Automatically retries with a fresh token if a 401 error occurs.
 */
function pickReadinessScore(
  entries: OuraDailyReadiness[],
  today: string,
): number | null {
  if (entries.length === 0) {
    return null;
  }

  const sorted = entries.sort(
    (a, b) => new Date(b.day).getTime() - new Date(a.day).getTime(),
  );
  const todayEntry = sorted.find((entry) => entry.day === today);

  return todayEntry?.score ?? sorted[0]?.score ?? null;
}

async function fetchDailyReadinessFromAPI(): Promise<{
  score: number | null;
}> {
  let token = await getAccessToken();

  if (!token) {
    return { score: null };
  }

  const { getLocalDateString } = await import("./oura-webhook");
  const today = getLocalDateString();
  const endDate = today;
  const startDate = new Date(
    new Date(`${today}T00:00:00`).getTime() - 3 * 24 * 60 * 60 * 1000,
  )
    .toISOString()
    .split("T")[0];

  const url = `https://api.ouraring.com/v2/usercollection/daily_readiness?start_date=${startDate}&end_date=${endDate}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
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

      return { score: pickReadinessScore(retryData.data ?? [], today) };
    }

    if (!response.ok) {
      console.error(
        `Oura API error: ${response.status} ${response.statusText}`,
      );
      return { score: null };
    }

    const data = (await response.json()) as OuraResponse<OuraDailyReadiness>;

    return { score: pickReadinessScore(data.data ?? [], today) };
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
  try {
    const { getLocalDateString, getReadinessFromKV } =
      await import("./oura-webhook");

    const today = getLocalDateString();
    const todayData = await getReadinessFromKV(today);

    if (todayData) {
      return { score: todayData.score };
    }

    return await fetchDailyReadinessFromAPI();
  } catch (error) {
    console.error("Failed to fetch readiness data from KV:", error);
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
