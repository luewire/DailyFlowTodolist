import { cookies } from 'next/headers';

export const FITBIT_AUTH_URL = 'https://www.fitbit.com/oauth2/authorize';
export const FITBIT_TOKEN_URL = 'https://api.fitbit.com/oauth2/token';
export const FITBIT_API_BASE = 'https://api.fitbit.com';

export const FITBIT_SCOPES = ['nutrition', 'activity', 'profile'];

export const COOKIE_ACCESS_TOKEN = 'dailyflow_fitbit_access';
export const COOKIE_REFRESH_TOKEN = 'dailyflow_fitbit_refresh';
export const COOKIE_USER_NAME = 'dailyflow_fitbit_user';
export const COOKIE_DEMO_CONNECTED = 'dailyflow_fitbit_demo';
export const COOKIE_RETURN_TO = 'dailyflow_fitbit_return';

export function isFitbitConfigured(): boolean {
  return Boolean(
    process.env.FITBIT_CLIENT_ID && process.env.FITBIT_CLIENT_SECRET
  );
}

export function getFitbitRedirectUri(origin: string): string {
  return process.env.FITBIT_REDIRECT_URI || `${origin}/api/fitbit/callback`;
}

export function getBasicAuthHeader(): string {
  const id = process.env.FITBIT_CLIENT_ID || '';
  const secret = process.env.FITBIT_CLIENT_SECRET || '';
  return `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`;
}

export function formatFitbitDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function refreshFitbitToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(COOKIE_REFRESH_TOKEN)?.value;
  if (!refreshToken || !isFitbitConfigured()) return null;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch(FITBIT_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const isProd = process.env.NODE_ENV === 'production';

  cookieStore.set(COOKIE_ACCESS_TOKEN, data.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: data.expires_in || 28800,
  });

  if (data.refresh_token) {
    cookieStore.set(COOKIE_REFRESH_TOKEN, data.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return data.access_token;
}

export async function fitbitFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const cookieStore = await cookies();
  let accessToken = cookieStore.get(COOKIE_ACCESS_TOKEN)?.value;

  if (!accessToken) {
    accessToken = (await refreshFitbitToken()) || undefined;
  }

  if (!accessToken) {
    return new Response(JSON.stringify({ error: 'Not connected to Fitbit' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const makeRequest = (token: string) =>
    fetch(`${FITBIT_API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });

  let res = await makeRequest(accessToken);

  if (res.status === 401) {
    const newToken = await refreshFitbitToken();
    if (newToken) {
      res = await makeRequest(newToken);
    }
  }

  return res;
}
