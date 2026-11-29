import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE_WHOOP_DEMO, isWhoopConfigured, whoopFetch } from '@/lib/whoop';

export interface WhoopSyncPayload {
  demoMode: boolean;
  syncedAt: string;
  recoveryScore: number | null;
  sleepHours: number | null;
  running: { id: string; distanceKm: number; name: string }[];
  meditation: { id: string; minutes: number; name: string }[];
  workouts: { id: string; name: string; durationMin: number; strain?: number }[];
}

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);

  if (!isWhoopConfigured()) {
    const cookieStore = await cookies();
    if (cookieStore.get(COOKIE_WHOOP_DEMO)?.value !== 'true') {
      return NextResponse.json({ error: 'Not connected to WHOOP' }, { status: 401 });
    }

    const demoPayload: WhoopSyncPayload = {
      demoMode: true,
      syncedAt: new Date().toISOString(),
      recoveryScore: 82,
      sleepHours: 7.6,
      running: [{ id: `whoop-run-${today}-1`, distanceKm: 3.2, name: 'WHOOP Run' }],
      meditation: [{ id: `whoop-med-${today}-1`, minutes: 12, name: 'WHOOP Breathwork' }],
      workouts: [{ id: `whoop-wk-${today}-1`, name: 'WHOOP Functional Fitness', durationMin: 42, strain: 12.4 }],
    };
    return NextResponse.json(demoPayload);
  }

  try {
    const [recRes, sleepRes, wkRes] = await Promise.all([
      whoopFetch('/recovery?limit=1'),
      whoopFetch('/activity/sleep?limit=1'),
      whoopFetch('/activity/workout?limit=10'),
    ]);

    if (recRes.status === 401 || wkRes.status === 401) {
      return NextResponse.json({ error: 'WHOOP session expired. Please reconnect.' }, { status: 401 });
    }

    const recJson = recRes.ok ? await recRes.json() : { records: [] };
    const sleepJson = sleepRes.ok ? await sleepRes.json() : { records: [] };
    const wkJson = wkRes.ok ? await wkRes.json() : { records: [] };

    const latestRec = recJson.records?.[0];
    const recoveryScore =
      latestRec?.score?.recovery_score !== undefined
        ? Math.round(Number(latestRec.score.recovery_score))
        : null;

    const latestSleep = sleepJson.records?.[0];
    const sleepMs =
      latestSleep?.score?.stage_summary?.total_in_bed_time_milli ||
      (latestSleep?.end && latestSleep?.start
        ? new Date(latestSleep.end).getTime() - new Date(latestSleep.start).getTime()
        : 0);
    const sleepHours = sleepMs > 0 ? Number((sleepMs / 3600000).toFixed(1)) : null;

    const running: WhoopSyncPayload['running'] = [];
    const meditation: WhoopSyncPayload['meditation'] = [];
    const workouts: WhoopSyncPayload['workouts'] = [];

    for (const w of wkJson.records || []) {
      const start = w.start ? new Date(w.start).getTime() : 0;
      const end = w.end ? new Date(w.end).getTime() : 0;
      const durationMin = Math.max(1, Math.round((end - start) / 60000));
      const sportId = Number(w.sport_id);
      const distMeters = Number(w.score?.distance_meter) || 0;
      const strain = w.score?.strain ? Number(Number(w.score.strain).toFixed(1)) : undefined;

      // WHOOP sport_id 0 = Running, 70 = Meditation
      if (sportId === 0 && distMeters > 0) {
        running.push({
          id: `whoop-run-${w.id}`,
          distanceKm: Number((distMeters / 1000).toFixed(2)),
          name: 'WHOOP Running',
        });
      } else if (sportId === 70) {
        meditation.push({
          id: `whoop-med-${w.id}`,
          minutes: durationMin,
          name: 'WHOOP Meditation',
        });
      } else {
        workouts.push({
          id: `whoop-wk-${w.id}`,
          name: 'WHOOP Workout',
          durationMin,
          strain,
        });
      }
    }

    return NextResponse.json({
      demoMode: false,
      syncedAt: new Date().toISOString(),
      recoveryScore,
      sleepHours,
      running,
      meditation,
      workouts,
    } satisfies WhoopSyncPayload);
  } catch (err) {
    console.error('WHOOP sync error:', err);
    return NextResponse.json({ error: 'Failed to sync with WHOOP' }, { status: 500 });
  }
}
