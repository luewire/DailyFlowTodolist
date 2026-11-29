import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_WHOOP_ACCESS,
  COOKIE_WHOOP_DEMO,
  COOKIE_WHOOP_REFRESH,
  COOKIE_WHOOP_USER,
  isWhoopConfigured,
} from '@/lib/whoop';

export async function GET() {
  const cookieStore = await cookies();
  const configured = isWhoopConfigured();

  if (!configured) {
    const demoConnected = cookieStore.get(COOKIE_WHOOP_DEMO)?.value === 'true';
    return NextResponse.json({
      connected: demoConnected,
      demoMode: true,
      userName: demoConnected ? cookieStore.get(COOKIE_WHOOP_USER)?.value || 'WHOOP Demo' : null,
    });
  }

  const hasToken = Boolean(
    cookieStore.get(COOKIE_WHOOP_ACCESS)?.value ||
      cookieStore.get(COOKIE_WHOOP_REFRESH)?.value
  );

  return NextResponse.json({
    connected: hasToken,
    demoMode: false,
    userName: hasToken ? cookieStore.get(COOKIE_WHOOP_USER)?.value || 'WHOOP Member' : null,
  });
}
