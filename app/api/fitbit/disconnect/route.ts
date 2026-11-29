import { NextResponse } from 'next/server';
import {
  COOKIE_ACCESS_TOKEN,
  COOKIE_DEMO_CONNECTED,
  COOKIE_REFRESH_TOKEN,
  COOKIE_USER_NAME,
} from '@/lib/fitbit';

export async function POST() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete(COOKIE_ACCESS_TOKEN);
  response.cookies.delete(COOKIE_REFRESH_TOKEN);
  response.cookies.delete(COOKIE_USER_NAME);
  response.cookies.delete(COOKIE_DEMO_CONNECTED);
  return response;
}
