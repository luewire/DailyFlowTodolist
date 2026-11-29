import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE_WHOOP_ACCESS,
  COOKIE_WHOOP_REFRESH,
  COOKIE_WHOOP_STATE,
  COOKIE_WHOOP_USER,
  getWhoopRedirectUri,
  WHOOP_API_BASE,
  WHOOP_TOKEN_URL,
} from '@/lib/whoop';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const error = request.nextUrl.searchParams.get('error');
  const state = request.nextUrl.searchParams.get('state');
  const savedState = request.cookies.get(COOKIE_WHOOP_STATE)?.value;

  if (error || !code || (savedState && state !== savedState)) {
    return NextResponse.redirect(new URL('/dashboard/settings?whoop=error', request.nextUrl.origin));
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: getWhoopRedirectUri(request.nextUrl.origin),
    client_id: process.env.WHOOP_CLIENT_ID || '',
    client_secret: process.env.WHOOP_CLIENT_SECRET || '',
  });

  const tokenRes = await fetch(WHOOP_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL('/dashboard/settings?whoop=error', request.nextUrl.origin));
  }

  const tokens = await tokenRes.json();
  let displayName = 'WHOOP Member';

  try {
    const profileRes = await fetch(`${WHOOP_API_BASE}/user/profile/basic`, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });
    if (profileRes.ok) {
      const p = await profileRes.json();
      const full = [p.first_name, p.last_name].filter(Boolean).join(' ');
      if (full) displayName = full;
    }
  } catch {
    // Keep fallback name
  }

  const isProd = process.env.NODE_ENV === 'production';
  const response = NextResponse.redirect(new URL('/dashboard/settings?whoop=connected', request.nextUrl.origin));

  response.cookies.set(COOKIE_WHOOP_ACCESS, tokens.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: tokens.expires_in || 3600,
  });

  if (tokens.refresh_token) {
    response.cookies.set(COOKIE_WHOOP_REFRESH, tokens.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  response.cookies.set(COOKIE_WHOOP_USER, displayName, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  response.cookies.delete(COOKIE_WHOOP_STATE);
  return response;
}
