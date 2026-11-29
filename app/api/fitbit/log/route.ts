import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_DEMO_CONNECTED,
  fitbitFetch,
  formatFitbitDate,
  isFitbitConfigured,
} from '@/lib/fitbit';

type LogBody =
  | { type: 'water'; amountMl: number }
  | { type: 'running'; distanceKm: number; name?: string; durationMin?: number }
  | { type: 'meditation'; minutes: number; name?: string }
  | { type: 'workout'; name: string; durationMin?: number };

export async function POST(request: NextRequest) {
  let body: LogBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!isFitbitConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get(COOKIE_DEMO_CONNECTED)?.value !== 'true') {
      return NextResponse.json({ skipped: true, reason: 'Not connected' });
    }
    return NextResponse.json({ ok: true, demoMode: true, type: body.type });
  }

  const today = formatFitbitDate();
  const now = new Date();
  const startTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;

  try {
    if (body.type === 'water') {
      const params = new URLSearchParams({
        amount: String(body.amountMl),
        date: today,
        unit: 'ml',
      });
      const res = await fitbitFetch(`/1/user/-/foods/log/water.json?${params.toString()}`, {
        method: 'POST',
      });
      if (!res.ok) {
        return NextResponse.json({ error: 'Failed to log water to Fitbit' }, { status: res.status });
      }
      return NextResponse.json({ ok: true, type: 'water' });
    }

    if (body.type === 'running') {
      const durationMs = Math.max(1, body.durationMin || Math.round(body.distanceKm * 6)) * 60000;
      const params = new URLSearchParams({
        activityId: '90009', // Fitbit Running
        startTime,
        durationMillis: String(durationMs),
        date: today,
        distance: String(body.distanceKm),
        distanceUnit: 'Kilometer',
      });
      const res = await fitbitFetch(`/1/user/-/activities.json?${params.toString()}`, {
        method: 'POST',
      });
      if (!res.ok) {
        return NextResponse.json({ error: 'Failed to log run to Fitbit' }, { status: res.status });
      }
      return NextResponse.json({ ok: true, type: 'running' });
    }

    if (body.type === 'meditation') {
      const params = new URLSearchParams({
        activityName: body.name || 'Meditation',
        manualCalories: '15',
        startTime,
        durationMillis: String(Math.max(1, body.minutes) * 60000),
        date: today,
      });
      const res = await fitbitFetch(`/1/user/-/activities.json?${params.toString()}`, {
        method: 'POST',
      });
      if (!res.ok) {
        return NextResponse.json({ error: 'Failed to log meditation to Fitbit' }, { status: res.status });
      }
      return NextResponse.json({ ok: true, type: 'meditation' });
    }

    if (body.type === 'workout') {
      const params = new URLSearchParams({
        activityId: '3000', // Fitbit Workout
        startTime,
        durationMillis: String(Math.max(5, body.durationMin || 20) * 60000),
        date: today,
      });
      const res = await fitbitFetch(`/1/user/-/activities.json?${params.toString()}`, {
        method: 'POST',
      });
      if (!res.ok) {
        return NextResponse.json({ error: 'Failed to log workout to Fitbit' }, { status: res.status });
      }
      return NextResponse.json({ ok: true, type: 'workout' });
    }

    return NextResponse.json({ error: 'Unsupported log type' }, { status: 400 });
  } catch (err) {
    console.error('Fitbit log push error:', err);
    return NextResponse.json({ error: 'Failed to push log to Fitbit' }, { status: 500 });
  }
}
