import { NextResponse } from 'next/server';
import {
  COOKIE_WHOOP_ACCESS,
  COOKIE_WHOOP_DEMO,
  COOKIE_WHOOP_REFRESH,
  COOKIE_WHOOP_USER,
} from '@/lib/whoop';

export async function POST() {
  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete(COOKIE_WHOOP_ACCESS);
  response.cookies.delete(COOKIE_WHOOP_REFRESH);
  response.cookies.delete(COOKIE_WHOOP_USER);
  response.cookies.delete(COOKIE_WHOOP_DEMO);
  return response;
}
