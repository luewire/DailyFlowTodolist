import { cookies } from 'next/headers';

export const WHOOP_AUTH_URL = 'https://api.prod.whoop.com/oauth/oauth2/auth';
export const WHOOP_TOKEN_URL = 'https://api.prod.whoop.com/oauth/oauth2/token';
export const WHOOP_API_BASE = 'https://api.prod.whoop.com/developer/v1';

export const WHOOP_SCOPES = ['read:profile', 'read:workout', 'read:recovery', 'read:sleep', 'offline'];

export const COOKIE_WHOOP_ACCESS = 'dailyflow_whoop_access';
export const COOKIE_WHOOP_REFRESH = 'dailyflow_whoop_refresh';
export const COOKIE_WHOOP_USER = 'dailyflow_whoop_user';
export const COOKIE_WHOOP_DEMO = 'dailyflow_whoop_demo';
export const COOKIE_WHOOP_STATE = 'dailyflow_whoop_state';

export function isWhoopConfigured(): boolean {
  return Boolean(process.env.WHOOP_CLIENT_ID && process.env.WHOOP_CLIENT_SECRET);
}

export function getWhoopRedirectUri(origin: string): string {
  return process.env.WHOOP_REDIRECT_URI || `${origin}/api/whoop/callback`;
}

export async function refreshWhoopToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(COOKIE_WHOOP_REFRESH)?.value;
  if (!refreshToken || !isWhoopConfigured()) return null;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: process.env.WHOOP_CLIENT_ID!,
    client_secret: process.env.WHOOP_CLIENT_SECRET!,
  });

  const res = await fetch(WHOOP_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set(COOKIE_WHOOP_ACCESS, data.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: data.expires_in || 3600,
  });

  if (data.refresh_token) {
    cookieStore.set(COOKIE_WHOOP_REFRESH, data.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return data.access_token;
}

export async function whoopFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_WHOOP_ACCESS)?.value;

  if (!accessToken) {
    accessToken = (await refreshWhoopToken()) || undefined;
  }

  if (!accessToken) {
    return new Response(JSON.stringify({ error: 'Not connected to WHOOP' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const makeReq = (token: string) =>
    fetch(`${WHOOP_API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });

  let res = await makeReq(accessToken);
  if (res.status === 401) {
    const fresh = await refreshWhoopToken();
    if (fresh) res = await makeReq(fresh);
  }
  return res;
}
