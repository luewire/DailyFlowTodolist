import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE_STRAVA_ACCESS,
  COOKIE_STRAVA_REFRESH,
  COOKIE_STRAVA_USER,
  STRAVA_TOKEN_URL,
} from '@/lib/strava';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const error = request.nextUrl.searchParams.get('error');

  if (error || !code) {
    return NextResponse.redirect(new URL('/dashboard/settings?strava=error', request.nextUrl.origin));
  }

  const tokenRes = await fetch(STRAVA_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL('/dashboard/settings?strava=error', request.nextUrl.origin));
  }

  const data = await tokenRes.json();
  const athlete = data.athlete;
  const displayName = athlete
    ? [athlete.firstname, athlete.lastname].filter(Boolean).join(' ') || athlete.username || 'Strava Athlete'
    : 'Strava Athlete';

  const isProd = process.env.NODE_ENV === 'production';
  const response = NextResponse.redirect(new URL('/dashboard/settings?strava=connected', request.nextUrl.origin));

  response.cookies.set(COOKIE_STRAVA_ACCESS, data.access_token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: data.expires_in || 21600,
  });

  if (data.refresh_token) {
    response.cookies.set(COOKIE_STRAVA_REFRESH, data.refresh_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  response.cookies.set(COOKIE_STRAVA_USER, displayName, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
