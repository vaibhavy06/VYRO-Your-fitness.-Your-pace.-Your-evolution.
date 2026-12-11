import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Check, ChevronLeft, Pause, Play, SkipForward, Square, X } from 'lucide-react-native';
import { Button, ProgressRing, Screen } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { radius, spacing, typography, useTheme, useSettingsStore } from '../../src/theme';
import { EXERCISES, MUSCLE_LABELS } from '../../src/data/exercises';
import { workoutById } from '../../src/data/workouts';
import { finishSession, logExerciseSet, startSession, abandonSession } from '../../src/db/repositories';
import { formatDuration } from '../../src/utils/stats';

type Phase = 'countdown' | 'exercise' | 'rest' | 'done';

const COUNTDOWN_SEC = 10;

export default function WorkoutPlayer() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = workoutById(id ?? '');

  const haptics = useSettingsStore((s) => s.hapticsEnabled);
  const defaultRest = useSettingsStore((s) => s.restSeconds);

  const [phase, setPhase] = useState<Phase>('countdown');
  const [exIdx, setExIdx] = useState(0);
  const [setIdx, setSetIdx] = useState(0);
  const [remaining, setRemaining] = useState(COUNTDOWN_SEC);
  const [paused, setPaused] = useState(false);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [pausedRemaining, setPausedRemaining] = useState<number | null>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [doneCount, setDoneCount] = useState(0);
  const [totalSets, setTotalSets] = useState(0);
  const [summary, setSummary] = useState<{ durationSec: number; calories: number; exercisesDone: number; pct: number } | null>(null);

  const finishedRef = useRef(false);
  const workoutStartRef = useRef<number>(Date.now());
  const pausedMsRef = useRef(0);
  const pauseStartRef = useRef<number | null>(null);
  const loggedRef = useRef<Set<string>>(new Set());

  const exercises = useMemo(() => {
    if (!workout) return [];
    return workout.exercises
      .map((we) => ({ we, ex: EXERCISES.find((e) => e.id === we.exerciseId)! }))
      .filter((x) => x.ex);
  }, [workout]);

  const totalExerciseCount = exercises.length;

  // init session once
  useEffect(() => {
    if (!workout || sessionId !== null) return;
    const total = workout.exercises.reduce((a, e) => a + e.sets, 0);
    setTotalSets(total);
    startSession(workout.id, workout.exercises.length).then(setSessionId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workout]);

  const cur = exercises[exIdx];
  const setCount = cur?.we.sets ?? 0;

  const buzz = useCallback(() => {
    if (haptics) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [haptics]);

  // ---------- timer engine ----------
  useEffect(() => {
    if (paused || phase === 'done' || endsAt === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        // phase transitions handled via effect below
      }
    };
    tick();
    const iv = setInterval(tick, 250);
    return () => clearInterval(iv);
  }, [endsAt, paused, phase]);

  // handle countdown end / exercise time end / rest end
  // endsAt !== null ensures a timer is actually armed (rep-based exercises wait for manual input)
  useEffect(() => {
    if (remaining > 0 || paused || phase === 'done' || endsAt === null) return;
    if (phase === 'countdown') {
      startExercise(0, 0);
      return;
    }
    if (phase === 'exercise') {
      completeCurrentSet();
      return;
    }
    if (phase === 'rest') {
      advanceAfterRest();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, phase, paused, endsAt]);

  // AppState: timestamps make this safe; on foreground the tick recalculates.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') {
        if (!paused && pauseStartRef.current === null) pauseStartRef.current = Date.now();
      } else if (state === 'active' && pauseStartRef.current !== null) {
        pausedMsRef.current += Date.now() - pauseStartRef.current;
        pauseStartRef.current = null;
      }
    });
    return () => sub.remove();
  }, []);

  const startTimer = useCallback((seconds: number) => {
    setRemaining(seconds);
    setEndsAt(Date.now() + seconds * 1000);
    setPausedRemaining(null);
  }, []);

  const pause = useCallback(() => {
    if (endsAt === null) return;
    const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    setPausedRemaining(left);
    setPaused(true);
    setEndsAt(null);
    if (pauseStartRef.current === null) pauseStartRef.current = Date.now();
  }, [endsAt]);

  const resume = useCallback(() => {
    if (pausedRemaining === null) return;
    if (pauseStartRef.current !== null) {
      pausedMsRef.current += Date.now() - pauseStartRef.current;
      pauseStartRef.current = null;
    }
    startTimer(pausedRemaining);
    setPaused(false);
  }, [pausedRemaining, startTimer]);

  const startExercise = useCallback((ei: number, si: number) => {
    setExIdx(ei);
    setSetIdx(si);
    const item = exercises[ei];
    if (!item) return;
    const duration = item.ex.kind === 'timed' ? (item.we.durationSec ?? 30) : 0;
    if (item.ex.kind === 'timed') {
      setPhase('exercise');
      startTimer(duration);
    } else {
      setPhase('exercise');
      setRemaining(0);
      setEndsAt(null);
    }
  }, [exercises, startTimer]);

  const logSet = useCallback(async (ei: number, si: number, reps?: number, dur?: number) => {
    if (sessionId === null) return;
    const item = exercises[ei];
    if (!item) return;
    const key = `${ei}-${si}`;
    if (loggedRef.current.has(key)) return;
    loggedRef.current.add(key);
    await logExerciseSet(sessionId, {
      exerciseId: item.ex.id,
      setNumber: si + 1,
      reps,
      durationSec: dur,
    });
    setDoneCount((c) => c + 1);
  }, [sessionId, exercises]);

  const completeCurrentSet = useCallback(async () => {
    if (!cur) return;
    const item = cur;
    if (item.ex.kind === 'timed') {
      await logSet(exIdx, setIdx, undefined, item.we.durationSec ?? 30);
    }
    buzz();
    // rest or next
    const isLastSetOfExercise = setIdx >= item.we.sets - 1;
    const isLastExercise = exIdx >= exercises.length - 1;
    if (isLastSetOfExercise && isLastExercise) {
      finish(true);
      return;
    }
    const restSec = item.we.restSec || defaultRest;
    setPhase('rest');
    startTimer(restSec);
  }, [cur, exIdx, setIdx, exercises.length, logSet, buzz, defaultRest, startTimer]);

  const advanceAfterRest = useCallback(() => {
    if (!cur) return;
    const isLastSet = setIdx >= cur.we.sets - 1;
    if (isLastSet) {
      const nextEi = exIdx + 1;
      if (nextEi < exercises.length) startExercise(nextEi, 0);
      else finish(true);
    } else {
      startExercise(exIdx, setIdx + 1);
    }
  }, [cur, exIdx, setIdx, exercises.length, startExercise]);

  const manualCompleteSet = useCallback(async () => {
    if (!cur || cur.ex.kind !== 'reps') return;
    await logSet(exIdx, setIdx, cur.we.reps);
    buzz();
    const isLastSetOfExercise = setIdx >= cur.we.sets - 1;
    const isLastExercise = exIdx >= exercises.length - 1;
    if (isLastSetOfExercise && isLastExercise) {
      finish(true);
      return;
    }
    const restSec = cur.we.restSec || defaultRest;
    setPhase('rest');
    startTimer(restSec);
  }, [cur, exIdx, setIdx, exercises.length, logSet, buzz, defaultRest, startTimer]);

  const finish = useCallback(async (completed: boolean) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const durationSec = Math.round((Date.now() - workoutStartRef.current - pausedMsRef.current) / 1000);
    const calories = workout ? Math.round((workout.caloriesMin + workout.caloriesMax) / 2 * (durationSec / (workout.estimatedMinutes * 60))) : 0;
    if (sessionId !== null && workout) {
      await finishSession(sessionId, durationSec, calories, completed, doneCount);
    }
    const pct = totalSets > 0 ? Math.round((doneCount / totalSets) * 100) : 0;
    setSummary({ durationSec, calories, exercisesDone: doneCount, pct });
    setPhase('done');
    setEndsAt(null);
    buzz();
  }, [sessionId, workout, doneCount, totalSets, buzz]);

  const endEarly = useCallback(async () => {
    if (sessionId !== null) {
      const durationSec = Math.round((Date.now() - workoutStartRef.current - pausedMsRef.current) / 1000);
      await abandonSession(sessionId, durationSec, 0, doneCount);
    }
    router.back();
  }, [sessionId, doneCount, router]);

  const skipExercise = useCallback(() => {
    if (!cur) return;
    const isLast = exIdx >= exercises.length - 1;
    if (isLast) { finish(doneCount === totalSets); return; }
    startExercise(exIdx + 1, 0);
  }, [cur, exIdx, exercises.length, startExercise, finish, doneCount, totalSets]);

  const prevExercise = useCallback(() => {
    if (exIdx === 0) return;
    startExercise(exIdx - 1, 0);
  }, [exIdx, startExercise]);

  // countdown init
  useEffect(() => {
    if (phase === 'countdown' && endsAt === null && remaining === COUNTDOWN_SEC) {
      startTimer(COUNTDOWN_SEC);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!workout) {
    return <Screen><Text style={{ color: t.text }}>Workout not found.</Text></Screen>;
  }

  const progress = phase === 'done' ? 1 : totalSets > 0 ? doneCount / totalSets : 0;

  // ---------- render ----------
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {/* header */}
      <View style={styles.header}>
        <Pressable onPress={endEarly} hitSlop={12}>
          <X size={24} color={t.textSecondary} />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[typography.caption, { color: t.textSecondary }]}>{workout.name}</Text>
          <Text style={[typography.caption, { color: t.textTertiary }]}>
            {phase === 'countdown' ? 'Get ready' : phase === 'rest' ? 'Rest' : cur ? `${exIdx + 1}/${totalExerciseCount} · Set ${setIdx + 1}/${setCount}` : ''}
          </Text>
        </View>
        <Pressable onPress={() => (paused ? resume() : pause())} hitSlop={12}>
          {paused ? <Play size={24} color={t.accent} /> : <Pause size={24} color={t.textSecondary} />}
        </Pressable>
      </View>

      {/* progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: t.accent }]} />
      </View>

      {phase === 'done' && summary ? (
        <SummaryView
          workoutName={workout.name}
          durationSec={summary.durationSec}
          calories={summary.calories}
          exercisesDone={summary.exercisesDone}
          pct={summary.pct}
          onDone={() => router.replace('/(tabs)')}
        />
      ) : phase === 'countdown' ? (
        <View style={styles.center}>
          <Text style={[typography.label, { color: t.textSecondary }]}>GET READY</Text>
          <Text style={[styles.bigNum, { color: t.accent }]}>{remaining}</Text>
          <Text style={[typography.body, { color: t.textSecondary }]}>{workout.name}</Text>
        </View>
      ) : phase === 'rest' ? (
        <View style={styles.center}>
          <Text style={[typography.label, { color: t.accentSecondary }]}>REST</Text>
          <Text style={[styles.bigNum, { color: t.accentSecondary }]}>{remaining}</Text>
          <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.md }]}>
            Next: {exercises[exIdx + 1 < exercises.length && setIdx >= (cur?.we.sets ?? 0) - 1 ? exIdx + 1 : exIdx]?.ex.name}
            {(setIdx < (cur?.we.sets ?? 0) - 1) ? ` · Set ${setIdx + 2}/${setCount}` : ''}
          </Text>
          <Button title="Skip rest" variant="secondary" onPress={advanceAfterRest} style={{ marginTop: spacing.xl }} />
        </View>
      ) : cur ? (
        <View style={styles.center}>
          {/* exercise card */}
          <View style={[styles.exBadge, { backgroundColor: t.card }]}>
            <ExerciseIcon name={cur.ex.icon} size={56} color={t.accent} />
          </View>
          <Text style={[typography.title, { color: t.text, marginTop: spacing.lg, textAlign: 'center' }]}>{cur.ex.name}</Text>
          <Text style={[typography.caption, { color: t.textSecondary, marginTop: 4 }]}>
            {MUSCLE_LABELS[cur.ex.muscle]} · Set {setIdx + 1} of {setCount}
          </Text>

          {cur.ex.kind === 'timed' ? (
            <View style={{ marginTop: spacing.xl, alignItems: 'center' }}>
              <ProgressRing progress={cur.we.durationSec ? remaining / (cur.we.durationSec ?? 30) : 0} size={180} stroke={12}>
                <Text style={styles.timerNum}>{formatDuration(remaining)}</Text>
              </ProgressRing>
              <Text style={[typography.caption, { color: t.textTertiary, marginTop: spacing.md }]}>
                Hold the position — timer auto-completes the set
              </Text>
            </View>
          ) : (
            <View style={{ marginTop: spacing.xl, alignItems: 'center' }}>
              <Text style={[styles.repNum, { color: t.accent }]}>{cur.we.reps ?? '—'}</Text>
              <Text style={[typography.label, { color: t.textSecondary }]}>REPS</Text>
              <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.md, textAlign: 'center', paddingHorizontal: spacing.xl }]}>
                {cur.ex.instructions[0]}
              </Text>
              <Button
                title={setIdx >= setCount - 1 && exIdx >= exercises.length - 1 ? 'Finish workout' : 'Complete set'}
                onPress={manualCompleteSet}
                style={{ marginTop: spacing.xl, minWidth: 220 }}
              />
            </View>
          )}

          {/* controls */}
          <View style={styles.controls}>
            <CtrlButton icon={<ChevronLeft size={20} color={t.text} />} label="Prev" onPress={prevExercise} disabled={exIdx === 0} />
            <CtrlButton icon={<SkipForward size={20} color={t.text} />} label="Skip" onPress={skipExercise} />
            <CtrlButton icon={<Check size={20} color={t.text} />} label="Done set" onPress={manualCompleteSet} disabled={cur.ex.kind === 'timed'} />
          </View>
        </View>
      ) : null}

      {paused && phase !== 'done' && (
        <View style={styles.pausedOverlay}>
          <Text style={[typography.heading, { color: t.text }]}>Paused</Text>
          <Button title="Resume" onPress={resume} style={{ marginTop: spacing.md }} />
        </View>
      )}
    </View>
  );
}

function CtrlButton({ icon, label, onPress, disabled }: { icon: React.ReactNode; label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.ctrl, { backgroundColor: t.card, borderColor: t.border, opacity: disabled ? 0.4 : 1 }]}>
      {icon}
      <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>{label}</Text>
    </Pressable>
  );
}

function SummaryView({ workoutName, durationSec, calories, exercisesDone, pct, onDone }: {
  workoutName: string; durationSec: number; calories: number; exercisesDone: number; pct: number; onDone: () => void;
}) {
  const t = useTheme();
  const achievement = pct >= 100 ? 'Workout complete — flawless execution.' : pct >= 70 ? 'Great work — most of the session done.' : 'Session saved — every rep counts.';
  return (
    <View style={styles.center}>
      <View style={[styles.trophyWrap, { backgroundColor: t.accentSoft }]}>
        <Check size={56} color={t.accent} strokeWidth={2.5} />
      </View>
      <Text style={[typography.title, { color: t.text, marginTop: spacing.lg }]}>Workout {pct >= 100 ? 'Complete' : 'Ended'}</Text>
      <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>{workoutName}</Text>

      <View style={styles.summaryGrid}>
        <SummaryStat label="Duration" value={formatDuration(durationSec)} />
        <SummaryStat label="Exercises" value={String(exercisesDone)} />
        <SummaryStat label="Calories" value={`~${calories}`} />
        <SummaryStat label="Completion" value={`${pct}%`} />
      </View>

      <Text style={[typography.body, { color: t.accent, marginTop: spacing.lg, textAlign: 'center', fontStyle: 'italic' }]}>
        {achievement}
      </Text>
      <Text style={[typography.caption, { color: t.textTertiary, marginTop: spacing.sm, textAlign: 'center' }]}>
        Saved to your history. Estimated calories — not medical data.
      </Text>
      <Button title="Done" onPress={onDone} style={{ marginTop: spacing.xl, minWidth: 200 }} />
    </View>
  );
}

function SummaryStat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={[styles.sumStat, { backgroundColor: t.card, borderColor: t.border }]}>
      <Text style={[typography.heading, { color: t.accent }]}>{value}</Text>
      <Text style={[typography.caption, { color: t.textSecondary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingTop: spacing.xl, paddingHorizontal: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.2)', marginTop: spacing.md, overflow: 'hidden' },
  progressFill: { height: '100%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.xxxl },
  bigNum: { fontSize: 96, fontWeight: '800', letterSpacing: -2, marginTop: spacing.sm },
  timerNum: { fontSize: 40, fontWeight: '800', color: '#fff' },
  repNum: { fontSize: 120, fontWeight: '800', letterSpacing: -4 },
  exBadge: { width: 120, height: 120, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.xxxl },
  ctrl: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.md, borderWidth: 1, minWidth: 90 },
  pausedOverlay: { ...StyleSheet.absoluteFill as object, backgroundColor: 'rgba(0,0,0,0.75)', alignItems: 'center', justifyContent: 'center' },
  trophyWrap: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center' },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xl, justifyContent: 'center' },
  sumStat: { width: '45%', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, alignItems: 'center' },
});
