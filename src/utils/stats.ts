import type { SessionRow, ActivityRow } from '../db/repositories';

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export function lastNDays(n: number): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) out.push(dateKey(addDays(today, -i)));
  return out;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Burning the midnight oil';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Winding down';
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return s > 0 && m === 0 ? `${s}s` : `${m}m ${s.toString().padStart(2, '0')}s`;
}

export function formatDurationShort(sec: number): string {
  const m = Math.round(sec / 60);
  return `${m} min`;
}

export function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

export function formatDateTime(ts: number): string {
  return new Date(ts).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export interface DayStats {
  date: string;
  steps: number;
  calories: number;
  activeMinutes: number;
  workoutMinutes: number;
  workouts: number;
}

export function emptyDay(date: string): DayStats {
  return { date, steps: 0, calories: 0, activeMinutes: 0, workoutMinutes: 0, workouts: 0 };
}

/** Merge activity_logs and completed sessions into per-day stats for the last n days. */
export function buildDailyStats(activity: ActivityRow[], sessions: SessionRow[], days: number): DayStats[] {
  const keys = lastNDays(days);
  const map = new Map<string, DayStats>(keys.map((k) => [k, emptyDay(k)]));
  for (const a of activity) {
    const d = map.get(a.date);
    if (d) {
      d.steps = a.steps;
      d.calories = a.calories;
      d.activeMinutes = a.active_minutes;
      d.workoutMinutes = a.workout_minutes;
    }
  }
  for (const s of sessions) {
    if (!s.completed) continue;
    const k = dateKey(new Date(s.started_at));
    const d = map.get(k);
    if (d) {
      d.workouts += 1;
      d.workoutMinutes += Math.round(s.duration_sec / 60);
      d.calories += s.calories;
    }
  }
  return keys.map((k) => map.get(k)!);
}

export function currentStreak(workoutDates: string[]): { current: number; longest: number } {
  const set = new Set(workoutDates);
  let current = 0;
  let cursor = new Date();
  // allow today or yesterday to start the streak
  if (!set.has(dateKey(cursor))) cursor = addDays(cursor, -1);
  while (set.has(dateKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  // longest
  const sorted = [...set].sort();
  let longest = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    if (prev && dateKey(addDays(new Date(prev + 'T00:00:00'), 1)) === d) run++;
    else run = 1;
    longest = Math.max(longest, run);
    prev = d;
  }
  return { current, longest };
}

export function weekKey(d: Date): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${weekNo}`;
}
