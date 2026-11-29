import { cookies } from 'next/headers';

export const STRAVA_AUTH_URL = 'https://www.strava.com/oauth/authorize';
export const STRAVA_TOKEN_URL = 'https://www.strava.com/oauth/token';
export const STRAVA_API_BASE = 'https://www.strava.com/api/v3';

export const COOKIE_STRAVA_ACCESS = 'dailyflow_strava_access';
export const COOKIE_STRAVA_REFRESH = 'dailyflow_strava_refresh';
export const COOKIE_STRAVA_USER = 'dailyflow_strava_user';
export const COOKIE_STRAVA_DEMO = 'dailyflow_strava_demo';

export function isStravaConfigured(): boolean {
  return Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);
}

export function getStravaRedirectUri(origin: string): string {
  return process.env.STRAVA_REDIRECT_URI || `${origin}/api/strava/callback`;
}

export async function refreshStravaToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(COOKIE_STRAVA_REFRESH)?.value;
  if (!refreshToken || !isStravaConfigured()) return null;

  const res = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set(COOKIE_STRAVA_ACCESS, data.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: data.expires_in || 21600,
  });

  if (data.refresh_token) {
    cookieStore.set(COOKIE_STRAVA_REFRESH, data.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return data.access_token;
}

export async function stravaFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_STRAVA_ACCESS)?.value;

  if (!accessToken) {
    accessToken = (await refreshStravaToken()) || undefined;
  }

  if (!accessToken) {
    return new Response(JSON.stringify({ error: 'Not connected to Strava' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const makeReq = (token: string) =>
    fetch(`${STRAVA_API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });

  let res = await makeReq(accessToken);
  if (res.status === 401) {
    const fresh = await refreshStravaToken();
    if (fresh) res = await makeReq(fresh);
  }
  return res;
}
