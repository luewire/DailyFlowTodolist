import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE_ACCESS_TOKEN,
  COOKIE_REFRESH_TOKEN,
  COOKIE_RETURN_TO,
  COOKIE_USER_NAME,
  FITBIT_API_BASE,
  FITBIT_TOKEN_URL,
  getBasicAuthHeader,
  getFitbitRedirectUri,
} from '@/lib/fitbit';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const error = request.nextUrl.searchParams.get('error');
  const returnTo = request.cookies.get(COOKIE_RETURN_TO)?.value || '/dashboard/settings';
  const safeReturnTo = returnTo.startsWith('/') ? returnTo : '/dashboard/settings';

  if (error || !code) {
    const failUrl = new URL(safeReturnTo, request.nextUrl.origin);
    failUrl.searchParams.set('fitbit', 'error');
    return NextResponse.redirect(failUrl);
  }

  const redirectUri = getFitbitRedirectUri(request.nextUrl.origin);
  const body = new URLSearchParams({
    client_id: process.env.FITBIT_CLIENT_ID || '',
    grant_type: 'authorization_code',
    redirect_uri: redirectUri,
    code,
  });

  const tokenRes = await fetch(FITBIT_TOKEN_URL, {
    method: 'POST',
    headers: {
      Authorization: getBasicAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });

  if (!tokenRes.ok) {
    const failUrl = new URL(safeReturnTo, request.nextUrl.origin);
    failUrl.searchParams.set('fitbit', 'error');
    return NextResponse.redirect(failUrl);
  }

  const tokens = await tokenRes.json();
  let displayName = 'Fitbit User';

  try {
    const profileRes = await fetch(`${FITBIT_API_BASE}/1/user/-/profile.json`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (profileRes.ok) {
      const profile = await profileRes.json();
      displayName = profile?.user?.displayName || profile?.user?.fullName || 'Fitbit User';
    }
  } catch {
    // Keep fallback display name
  }

  const isProd = process.env.NODE_ENV === 'production';
  const successUrl = new URL(safeReturnTo, request.nextUrl.origin);
  successUrl.searchParams.set('fitbit', 'connected');

  const response = NextResponse.redirect(successUrl);
  response.cookies.set(COOKIE_ACCESS_TOKEN, tokens.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: tokens.expires_in || 28800,
  });

  if (tokens.refresh_token) {
    response.cookies.set(COOKIE_REFRESH_TOKEN, tokens.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  response.cookies.set(COOKIE_USER_NAME, displayName, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  response.cookies.delete(COOKIE_RETURN_TO);
  return response;
}
