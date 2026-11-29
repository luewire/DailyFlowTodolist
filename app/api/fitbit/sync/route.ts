import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  COOKIE_DEMO_CONNECTED,
  fitbitFetch,
  formatFitbitDate,
  isFitbitConfigured,
} from '@/lib/fitbit';

export interface FitbitSyncPayload {
  demoMode: boolean;
  syncedAt: string;
  water: { id: string; amount: number; name: string }[];
  running: { id: string; distanceKm: number; name: string }[];
  meditation: { id: string; minutes: number; name: string }[];
  workouts: { id: string; name: string; durationMin: number; calories?: number }[];
}

export async function GET() {
  const today = formatFitbitDate();

  if (!isFitbitConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get(COOKIE_DEMO_CONNECTED)?.value !== 'true') {
      return NextResponse.json({ error: 'Not connected to Fitbit' }, { status: 401 });
    }

    const demoPayload: FitbitSyncPayload = {
      demoMode: true,
      syncedAt: new Date().toISOString(),
      water: [{ id: `fitbit-water-${today}-1`, amount: 500, name: 'Fitbit Water Log' }],
      running: [{ id: `fitbit-run-${today}-1`, distanceKm: 2.5, name: 'Fitbit Morning Run' }],
      meditation: [{ id: `fitbit-med-${today}-1`, minutes: 10, name: 'Fitbit Mindfulness' }],
      workouts: [{ id: `fitbit-wk-${today}-1`, name: 'Fitbit Strength Training', durationMin: 30 }],
    };

    return NextResponse.json(demoPayload);
  }

  try {
    const [waterRes, activitiesRes] = await Promise.all([
      fitbitFetch(`/1/user/-/foods/log/water/date/${today}.json`),
      fitbitFetch(`/1/user/-/activities/list.json?afterDate=${today}&sort=desc&offset=0&limit=20`),
    ]);

    if (waterRes.status === 401 || activitiesRes.status === 401) {
      return NextResponse.json({ error: 'Fitbit session expired. Please reconnect.' }, { status: 401 });
    }

    const waterData = waterRes.ok ? await waterRes.json() : { water: [] };
    const activitiesData = activitiesRes.ok ? await activitiesRes.json() : { activities: [] };

    const water = (waterData.water || []).map((entry: any) => ({
      id: `fitbit-water-${entry.logId}`,
      amount: Math.round(Number(entry.amount) || 0),
      name: 'Fitbit Water',
    }));

    const running: FitbitSyncPayload['running'] = [];
    const meditation: FitbitSyncPayload['meditation'] = [];
    const workouts: FitbitSyncPayload['workouts'] = [];

    for (const act of activitiesData.activities || []) {
      const name = String(act.activityName || 'Activity');
      const lower = name.toLowerCase();
      const durationMin = Math.max(1, Math.round((Number(act.activeDuration || act.duration) || 0) / 60000));
      const logId = String(act.logId || Date.now());

      if (lower.includes('run') || lower.includes('jog') || lower.includes('treadmill')) {
        const rawDist = Number(act.distance) || 0;
        const unit = String(act.distanceUnit || 'Kilometer').toLowerCase();
        const distanceKm = unit.includes('mile') ? Number((rawDist * 1.60934).toFixed(2)) : Number(rawDist.toFixed(2));
        if (distanceKm > 0) {
          running.push({ id: `fitbit-run-${logId}`, distanceKm, name: `Fitbit ${name}` });
        }
      } else if (lower.includes('meditat') || lower.includes('mindful') || lower.includes('yoga')) {
        meditation.push({ id: `fitbit-med-${logId}`, minutes: durationMin, name: `Fitbit ${name}` });
      } else {
        workouts.push({
          id: `fitbit-wk-${logId}`,
          name,
          durationMin,
          calories: act.calories ? Math.round(Number(act.calories)) : undefined,
        });
      }
    }

    const payload: FitbitSyncPayload = {
      demoMode: false,
      syncedAt: new Date().toISOString(),
      water,
      running,
      meditation,
      workouts,
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error('Fitbit sync error:', err);
    return NextResponse.json({ error: 'Failed to sync with Fitbit' }, { status: 500 });
  }
}
