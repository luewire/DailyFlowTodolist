import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_STRAVA_ACCESS,
  COOKIE_STRAVA_DEMO,
  COOKIE_STRAVA_REFRESH,
  COOKIE_STRAVA_USER,
  isStravaConfigured,
} from '@/lib/strava';

export async function GET() {
  const cookieStore = await cookies();
  const configured = isStravaConfigured();

  if (!configured) {
    const demoConnected = cookieStore.get(COOKIE_STRAVA_DEMO)?.value === 'true';
    return NextResponse.json({
      connected: demoConnected,
      demoMode: true,
      userName: demoConnected ? cookieStore.get(COOKIE_STRAVA_USER)?.value || 'Strava / Garmin Demo' : null,
    });
  }

  const hasToken = Boolean(
    cookieStore.get(COOKIE_STRAVA_ACCESS)?.value ||
      cookieStore.get(COOKIE_STRAVA_REFRESH)?.value
  );

  return NextResponse.json({
    connected: hasToken,
    demoMode: false,
    userName: hasToken ? cookieStore.get(COOKIE_STRAVA_USER)?.value || 'Strava Athlete' : null,
  });
}
