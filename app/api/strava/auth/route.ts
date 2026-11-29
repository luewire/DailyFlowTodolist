import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE_STRAVA_DEMO,
  COOKIE_STRAVA_USER,
  getStravaRedirectUri,
  isStravaConfigured,
  STRAVA_AUTH_URL,
} from '@/lib/strava';

export async function GET(request: NextRequest) {
  if (!isStravaConfigured()) {
    const redirectUrl = new URL('/dashboard/settings', request.nextUrl.origin);
    redirectUrl.searchParams.set('strava', 'connected');
    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(COOKIE_STRAVA_DEMO, 'true', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.set(COOKIE_STRAVA_USER, 'Strava / Garmin Demo', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  }

  const authUrl = new URL(STRAVA_AUTH_URL);
  authUrl.searchParams.set('client_id', process.env.STRAVA_CLIENT_ID!);
  authUrl.searchParams.set('redirect_uri', getStravaRedirectUri(request.nextUrl.origin));
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'read,activity:read_all');
  authUrl.searchParams.set('approval_prompt', 'auto');

  return NextResponse.redirect(authUrl);
}
