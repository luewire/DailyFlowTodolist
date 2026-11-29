import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE_STRAVA_DEMO, isStravaConfigured, stravaFetch } from '@/lib/strava';

export interface StravaSyncPayload {
  demoMode: boolean;
  syncedAt: string;
  running: { id: string; distanceKm: number; name: string }[];
  meditation: { id: string; minutes: number; name: string }[];
  workouts: { id: string; name: string; durationMin: number; source?: string }[];
}

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);

  if (!isStravaConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get(COOKIE_STRAVA_DEMO)?.value !== 'true') {
      return NextResponse.json({ error: 'Not connected to Strava' }, { status: 401 });
    }

    return NextResponse.json({
      demoMode: true,
      syncedAt: new Date().toISOString(),
      running: [{ id: `strava-run-${today}-1`, distanceKm: 5.0, name: 'Garmin 5K Run (via Strava)' }],
      meditation: [],
      workouts: [{ id: `strava-wk-${today}-1`, name: 'Garmin Strength Session', durationMin: 35, source: 'Garmin' }],
    } satisfies StravaSyncPayload);
  }

  try {
    const startOfWeek = Math.floor((Date.now() - 7 * 86400000) / 1000);
    const res = await stravaFetch(`/athlete/activities?after=${startOfWeek}&per_page=20`);

    if (res.status === 401) {
      return NextResponse.json({ error: 'Strava session expired. Please reconnect.' }, { status: 401 });
    }
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch Strava activities' }, { status: res.status });
    }

    const activities = await res.json();
    const running: StravaSyncPayload['running'] = [];
    const meditation: StravaSyncPayload['meditation'] = [];
    const workouts: StravaSyncPayload['workouts'] = [];

    for (const act of activities || []) {
      const sport = String(act.sport_type || act.type || '').toLowerCase();
      const name = String(act.name || 'Strava Activity');
      const durationMin = Math.max(1, Math.round((Number(act.moving_time || act.elapsed_time) || 0) / 60));
      const distKm = Number(((Number(act.distance) || 0) / 1000).toFixed(2));
      const id = String(act.id);

      if (sport.includes('run') && distKm > 0) {
        running.push({ id: `strava-run-${id}`, distanceKm: distKm, name });
      } else if (sport.includes('yoga') || name.toLowerCase().includes('meditat')) {
        meditation.push({ id: `strava-med-${id}`, minutes: durationMin, name });
      } else {
        workouts.push({
          id: `strava-wk-${id}`,
          name,
          durationMin,
          source: act.device_name || 'Strava',
        });
      }
    }

    return NextResponse.json({
      demoMode: false,
      syncedAt: new Date().toISOString(),
      running,
      meditation,
      workouts,
    } satisfies StravaSyncPayload);
  } catch (err) {
    console.error('Strava sync error:', err);
    return NextResponse.json({ error: 'Failed to sync with Strava' }, { status: 500 });
  }
}
