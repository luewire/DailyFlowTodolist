import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  COOKIE_WHOOP_DEMO,
  COOKIE_WHOOP_STATE,
  COOKIE_WHOOP_USER,
  getWhoopRedirectUri,
  isWhoopConfigured,
  WHOOP_AUTH_URL,
  WHOOP_SCOPES,
} from '@/lib/whoop';

export async function GET(request: NextRequest) {
  if (!isWhoopConfigured()) {
    const redirectUrl = new URL('/dashboard/settings', request.nextUrl.origin);
    redirectUrl.searchParams.set('whoop', 'connected');
    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(COOKIE_WHOOP_DEMO, 'true', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.set(COOKIE_WHOOP_USER, 'WHOOP Demo', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  }

  const state = crypto.randomBytes(12).toString('hex');
  const authUrl = new URL(WHOOP_AUTH_URL);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', process.env.WHOOP_CLIENT_ID!);
  authUrl.searchParams.set('redirect_uri', getWhoopRedirectUri(request.nextUrl.origin));
  authUrl.searchParams.set('scope', WHOOP_SCOPES.join(' '));
  authUrl.searchParams.set('state', state);

  const response = NextResponse.redirect(authUrl);
  response.cookies.set(COOKIE_WHOOP_STATE, state, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  return response;
}
