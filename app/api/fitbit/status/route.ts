import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_ACCESS_TOKEN,
  COOKIE_DEMO_CONNECTED,
  COOKIE_REFRESH_TOKEN,
  COOKIE_USER_NAME,
  isFitbitConfigured,
} from '@/lib/fitbit';

export async function GET() {
  const cookieStore = await cookies();
  const configured = isFitbitConfigured();

  if (!configured) {
    const demoConnected = cookieStore.get(COOKIE_DEMO_CONNECTED)?.value === 'true';
    return NextResponse.json({
      connected: demoConnected,
      demoMode: true,
      userName: demoConnected ? cookieStore.get(COOKIE_USER_NAME)?.value || 'Fitbit Demo' : null,
    });
  }

  const hasToken = Boolean(
    cookieStore.get(COOKIE_ACCESS_TOKEN)?.value ||
      cookieStore.get(COOKIE_REFRESH_TOKEN)?.value
  );

  return NextResponse.json({
    connected: hasToken,
    demoMode: false,
    userName: hasToken ? cookieStore.get(COOKIE_USER_NAME)?.value || 'Fitbit User' : null,
  });
}
