import { getDb } from './database';
import type { Exercise, MuscleGroup } from '../data/exercises';
import type { Workout } from '../data/workouts';

// ---------- Lookups ----------

export async function getExercise(id: string): Promise<Exercise | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM exercises WHERE id = ?', id);
  return row ? (JSON.parse(row.data) as Exercise) : null;
}

export async function getAllExercises(): Promise<Exercise[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ data: string }>('SELECT data FROM exercises');
  return rows.map((r) => JSON.parse(r.data) as Exercise);
}

export async function getWorkout(id: string): Promise<Workout | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ data: string }>('SELECT data FROM workouts WHERE id = ?', id);
  return row ? (JSON.parse(row.data) as Workout) : null;
}

export async function getAllWorkouts(): Promise<Workout[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ data: string }>('SELECT data FROM workouts');
  return rows.map((r) => JSON.parse(r.data) as Workout);
}

// ---------- Favourites ----------

export async function getFavourites(): Promise<string[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ workout_id: string }>('SELECT workout_id FROM favourites');
  return rows.map((r) => r.workout_id);
}

export async function toggleFavourite(workoutId: string): Promise<boolean> {
  const db = await getDb();
  const existing = await db.getFirstAsync<{ workout_id: string }>('SELECT workout_id FROM favourites WHERE workout_id = ?', workoutId);
  if (existing) {
    await db.runAsync('DELETE FROM favourites WHERE workout_id = ?', workoutId);
    return false;
  }
  await db.runAsync('INSERT INTO favourites (workout_id) VALUES (?)', workoutId);
  return true;
}

// ---------- Sessions ----------

export interface SessionRow {
  id: number;
  workout_id: string;
  started_at: number;
  ended_at: number | null;
  duration_sec: number;
  calories: number;
  completed: number;
  exercises_done: number;
  exercises_total: number;
}

export interface ExerciseLogInput {
  exerciseId: string;
  setNumber: number;
  reps?: number;
  durationSec?: number;
  completed?: boolean;
}

export async function startSession(workoutId: string, exercisesTotal: number): Promise<number> {
  const db = await getDb();
  const res = await db.runAsync(
    'INSERT INTO workout_sessions (workout_id, started_at, exercises_total) VALUES (?, ?, ?)',
    workoutId,
    Date.now(),
    exercisesTotal,
  );
  return res.lastInsertRowId;
}

export async function logExerciseSet(sessionId: number, log: ExerciseLogInput) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO exercise_logs (session_id, exercise_id, set_number, reps, duration_sec, completed) VALUES (?, ?, ?, ?, ?, ?)',
    sessionId,
    log.exerciseId,
    log.setNumber,
    log.reps ?? null,
    log.durationSec ?? null,
    log.completed === false ? 0 : 1,
  );
}

export async function finishSession(sessionId: number, durationSec: number, calories: number, completed: boolean, exercisesDone: number) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE workout_sessions SET ended_at = ?, duration_sec = ?, calories = ?, completed = ?, exercises_done = ? WHERE id = ?',
      Date.now(),
      durationSec,
      calories,
      completed ? 1 : 0,
      exercisesDone,
      sessionId,
    );
    const sess = await db.getFirstAsync<SessionRow>('SELECT * FROM workout_sessions WHERE id = ?', sessionId);
    if (sess && completed) {
      const date = new Date(sess.started_at).toISOString().slice(0, 10);
      await db.runAsync(
        `INSERT INTO activity_logs (date, workout_minutes, calories, source)
         VALUES (?, ?, ?, 'manual')
         ON CONFLICT(date) DO UPDATE SET
           workout_minutes = workout_minutes + excluded.workout_minutes,
           calories = calories + excluded.calories`,
        date,
        Math.round(durationSec / 60),
        calories,
      );
    }
  });
}

export async function abandonSession(sessionId: number, durationSec: number, calories: number, exercisesDone: number) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE workout_sessions SET ended_at = ?, duration_sec = ?, calories = ?, completed = 0, exercises_done = ? WHERE id = ?',
    Date.now(),
    durationSec,
    calories,
    exercisesDone,
    sessionId,
  );
}

export async function getSessions(limit = 50): Promise<SessionRow[]> {
  const db = await getDb();
  return db.getAllAsync<SessionRow>('SELECT * FROM workout_sessions ORDER BY started_at DESC LIMIT ?', limit);
}

export async function getSession(id: number): Promise<SessionRow | null> {
  const db = await getDb();
  return db.getFirstAsync<SessionRow>('SELECT * FROM workout_sessions WHERE id = ?', id);
}

export async function getSessionLogs(sessionId: number) {
  const db = await getDb();
  return db.getAllAsync<{
    id: number; session_id: number; exercise_id: string; set_number: number;
    reps: number | null; duration_sec: number | null; completed: number;
  }>('SELECT * FROM exercise_logs WHERE session_id = ? ORDER BY id', sessionId);
}

// ---------- Activity ----------

export interface ActivityRow {
  id: number;
  date: string; // YYYY-MM-DD
  steps: number;
  distance_m: number;
  active_minutes: number;
  calories: number;
  workout_minutes: number;
  source: string;
}

export async function getActivityForDate(date: string): Promise<ActivityRow | null> {
  const db = await getDb();
  return db.getFirstAsync<ActivityRow>('SELECT * FROM activity_logs WHERE date = ?', date);
}

export async function upsertActivity(date: string, patch: Partial<Omit<ActivityRow, 'id' | 'date'>>) {
  const db = await getDb();
  const existing = await getActivityForDate(date);
  if (!existing) {
    await db.runAsync(
      'INSERT INTO activity_logs (date, steps, distance_m, active_minutes, calories, workout_minutes, source) VALUES (?, ?, ?, ?, ?, ?, ?)',
      date,
      patch.steps ?? 0,
      patch.distance_m ?? 0,
      patch.active_minutes ?? 0,
      patch.calories ?? 0,
      patch.workout_minutes ?? 0,
      patch.source ?? 'manual',
    );
  } else {
    await db.runAsync(
      'UPDATE activity_logs SET steps=?, distance_m=?, active_minutes=?, calories=?, workout_minutes=?, source=? WHERE date=?',
      patch.steps ?? existing.steps,
      patch.distance_m ?? existing.distance_m,
      patch.active_minutes ?? existing.active_minutes,
      patch.calories ?? existing.calories,
      patch.workout_minutes ?? existing.workout_minutes,
      patch.source ?? existing.source,
      date,
    );
  }
}

export async function addActivity(date: string, delta: { steps?: number; distance_m?: number; active_minutes?: number; calories?: number; workout_minutes?: number }, source = 'manual') {
  const db = await getDb();
  const existing = await getActivityForDate(date);
  await db.runAsync(
    `INSERT INTO activity_logs (date, steps, distance_m, active_minutes, calories, workout_minutes, source)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       steps = steps + excluded.steps,
       distance_m = distance_m + excluded.distance_m,
       active_minutes = active_minutes + excluded.active_minutes,
       calories = calories + excluded.calories,
       workout_minutes = workout_minutes + excluded.workout_minutes`,
    date,
    delta.steps ?? 0,
    delta.distance_m ?? 0,
    delta.active_minutes ?? 0,
    delta.calories ?? 0,
    delta.workout_minutes ?? 0,
    existing?.source === 'device' ? 'device' : source,
  );
}

export async function getActivityRange(startDate: string, endDate: string): Promise<ActivityRow[]> {
  const db = await getDb();
  return db.getAllAsync<ActivityRow>(
    'SELECT * FROM activity_logs WHERE date >= ? AND date <= ? ORDER BY date',
    startDate,
    endDate,
  );
}

// ---------- Milestones ----------

export async function addMilestone(title: string, note?: string) {
  const db = await getDb();
  await db.runAsync('INSERT INTO milestones (created_at, title, note) VALUES (?, ?, ?)', Date.now(), title, note ?? null);
}

export async function getMilestones() {
  const db = await getDb();
  return db.getAllAsync<{ id: number; created_at: number; title: string; note: string | null }>(
    'SELECT * FROM milestones ORDER BY created_at DESC',
  );
}

// ---------- Challenges ----------

export interface ChallengeRow {
  id: string;
  name: string;
  kind: string;
  target: number;
  start_date: string;
  status: string;
  progress: number;
  created_at: number;
}

export async function getChallenges(): Promise<ChallengeRow[]> {
  const db = await getDb();
  return db.getAllAsync<ChallengeRow>('SELECT * FROM challenges ORDER BY created_at DESC');
}

export async function enrollChallenge(c: { id: string; name: string; kind: string; target: number }) {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR IGNORE INTO challenges (id, name, kind, target, start_date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    c.id,
    c.name,
    c.kind,
    c.target,
    new Date().toISOString().slice(0, 10),
    Date.now(),
  );
}

export async function updateChallengeProgress(id: string, progress: number, status?: string) {
  const db = await getDb();
  if (status) {
    await db.runAsync('UPDATE challenges SET progress = ?, status = ? WHERE id = ?', progress, status, id);
  } else {
    await db.runAsync('UPDATE challenges SET progress = ? WHERE id = ?', progress, id);
  }
}

export async function deleteChallenge(id: string) {
  const db = await getDb();
  await db.runAsync('DELETE FROM challenges WHERE id = ?', id);
}

// ---------- Stats helpers ----------

export function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function getWorkoutDatesSince(days: number): Promise<string[]> {
  const db = await getDb();
  const since = Date.now() - days * 86400000;
  const rows = await db.getAllAsync<{ started_at: number }>(
    'SELECT started_at FROM workout_sessions WHERE completed = 1 AND started_at >= ?',
    since,
  );
  return rows.map((r) => new Date(r.started_at).toISOString().slice(0, 10));
}
