import { NextResponse } from 'next/server';
import {
  COOKIE_STRAVA_ACCESS,
  COOKIE_STRAVA_DEMO,
  COOKIE_STRAVA_REFRESH,
  COOKIE_STRAVA_USER,
} from '@/lib/strava';

export async function POST() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete(COOKIE_STRAVA_ACCESS);
  response.cookies.delete(COOKIE_STRAVA_REFRESH);
  response.cookies.delete(COOKIE_STRAVA_USER);
  response.cookies.delete(COOKIE_STRAVA_DEMO);
  return response;
}
