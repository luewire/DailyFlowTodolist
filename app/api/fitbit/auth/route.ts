import { NextRequest, NextResponse } from 'next/server';
import {
  COOKIE_DEMO_CONNECTED,
  COOKIE_RETURN_TO,
  COOKIE_USER_NAME,
  FITBIT_AUTH_URL,
  FITBIT_SCOPES,
  getFitbitRedirectUri,
  isFitbitConfigured,
} from '@/lib/fitbit';

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get('returnTo') || '/dashboard/settings';
  const safeReturnTo = returnTo.startsWith('/') ? returnTo : '/dashboard/settings';

  // Local/demo mode: simulate instant Fitbit OAuth connection
  if (!isFitbitConfigured()) {
    const redirectUrl = new URL(safeReturnTo, request.nextUrl.origin);
    redirectUrl.searchParams.set('fitbit', 'connected');
    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set(COOKIE_DEMO_CONNECTED, 'true', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    response.cookies.set(COOKIE_USER_NAME, 'Fitbit Demo', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  }

  const redirectUri = getFitbitRedirectUri(request.nextUrl.origin);
  const authUrl = new URL(FITBIT_AUTH_URL);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('client_id', process.env.FITBIT_CLIENT_ID!);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('scope', FITBIT_SCOPES.join(' '));
  authUrl.searchParams.set('prompt', 'consent');

  const response = NextResponse.redirect(authUrl);
  response.cookies.set(COOKIE_RETURN_TO, safeReturnTo, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  });
  return response;
}
