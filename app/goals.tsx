import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Plus, Target, Trash2 } from 'lucide-react-native';
import { Button, Card, Chip, Field, ProgressRing, Screen, SectionTitle } from '../src/components/ui';
import { radius, spacing, typography, useTheme } from '../src/theme';
import { useProfileStore } from '../src/store/profile';
import { useGoalsStore, type CustomGoal } from '../src/store/goals';
import { getSessions, getActivityRange, getWorkoutDatesSince } from '../src/db/repositories';
import { currentStreak, dateKey, lastNDays } from '../src/utils/stats';

export default function GoalsScreen() {
  const t = useTheme();
  const router = useRouter();
  const profile = useProfileStore();
  const updateProfile = useProfileStore((s) => s.update);
  const custom = useGoalsStore((s) => s.custom);
  const addGoal = useGoalsStore((s) => s.add);
  const removeGoal = useGoalsStore((s) => s.remove);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [unit, setUnit] = useState('reps');

  const [stats, setStats] = useState({ workoutsThisWeek: 0, avgSteps: 0, streak: 0 });

  const load = useCallback(async () => {
    const sessions = await getSessions(200);
    const weekAgo = Date.now() - 7 * 86400000;
    const workoutsThisWeek = sessions.filter((s) => s.completed && s.started_at >= weekAgo).length;
    const days = lastNDays(7);
    const act = await getActivityRange(days[0], days[6]);
    const avgSteps = act.length ? Math.round(act.reduce((a, x) => a + x.steps, 0) / act.length) : 0;
    const dates = await getWorkoutDatesSince(365);
    setStats({ workoutsThisWeek, avgSteps, streak: currentStreak(dates).current });
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const addCustom = () => {
    if (!title.trim() || !target.trim()) return;
    addGoal({ title: title.trim(), target: parseFloat(target), unit: unit || 'reps' });
    setTitle(''); setTarget(''); setShowAdd(false);
  };

  return (
    <Screen>
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
        <Text style={[typography.title, { color: t.text, flex: 1 }]}>Goals & targets</Text>
      </View>

      <SectionTitle title="Daily targets" />
      <Card>
        <TargetEditor label="Daily steps" value={profile.stepGoal} suffix="" min={2000} max={30000} step={500} onChange={(v) => updateProfile({ stepGoal: v })} />
        <TargetEditor label="Workouts per week" value={profile.workoutGoalPerWeek} suffix="" min={1} max={7} step={1} onChange={(v) => updateProfile({ workoutGoalPerWeek: v })} />
        <TargetEditor label="Active minutes / day" value={profile.activeMinutesGoal} suffix="" min={10} max={120} step={5} onChange={(v) => updateProfile({ activeMinutesGoal: v })} />
      </Card>
      <Text style={[typography.caption, { color: t.textTertiary, marginTop: spacing.xs }]}>
        Targets are goals, not prescriptions. Adjust to what is realistic for you.
      </Text>

      <SectionTitle title="This week" />
      <Card>
        <GoalStatus label="Workouts" current={stats.workoutsThisWeek} target={profile.workoutGoalPerWeek} suffix="sessions" color={t.accent} />
        <GoalStatus label="Avg daily steps" current={stats.avgSteps} target={profile.stepGoal} suffix="steps" color={t.accentSecondary} />
        <GoalStatus label="Current streak" current={stats.streak} target={7} suffix="days" color={t.success} />
      </Card>

      <SectionTitle title="Custom goals" action={showAdd ? 'Close' : 'Add'} onAction={() => setShowAdd(!showAdd)} />
      {showAdd && (
        <Card style={{ marginBottom: spacing.md }}>
          <Field label="Goal title" value={title} onChangeText={setTitle} placeholder="e.g. 100 push-ups" />
          <Field label="Target number" value={target} onChangeText={setTarget} keyboardType="decimal-pad" placeholder="100" />
          <Text style={[typography.caption, { color: t.textSecondary, marginBottom: spacing.sm }]}>Unit</Text>
          <View style={styles.chipRow}>
            {['reps', 'min', 'km', 'sessions', 'pages'].map((u) => (
              <Chip key={u} label={u} active={unit === u} onPress={() => setUnit(u)} />
            ))}
          </View>
          <Button title="Create goal" onPress={addCustom} style={{ marginTop: spacing.md }} />
        </Card>
      )}
      {custom.length === 0 && !showAdd ? (
        <Card><Text style={[typography.body, { color: t.textSecondary }]}>No custom goals yet. Create one to track something specific.</Text></Card>
      ) : (
        custom.map((g) => <CustomGoalCard key={g.id} goal={g} onDelete={() => removeGoal(g.id)} />)
      )}
    </Screen>
  );
}

function TargetEditor({ label, value, suffix, min, max, step, onChange }: {
  label: string; value: number; suffix: string; min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  const t = useTheme();
  return (
    <View style={styles.targetRow}>
      <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable onPress={() => onChange(Math.max(min, value - step))} style={[styles.stepBtn, { backgroundColor: t.cardElevated }]}>
          <Text style={[typography.heading, { color: t.text }]}>−</Text>
        </Pressable>
        <Text style={[typography.bodyStrong, { color: t.accent, minWidth: 70, textAlign: 'center' }]}>{value}{suffix}</Text>
        <Pressable onPress={() => onChange(Math.min(max, value + step))} style={[styles.stepBtn, { backgroundColor: t.cardElevated }]}>
          <Text style={[typography.heading, { color: t.text }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

function GoalStatus({ label, current, target, suffix, color }: { label: string; current: number; target: number; suffix: string; color: string }) {
  const t = useTheme();
  const pct = Math.min(1, target > 0 ? current / target : 0);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={[typography.caption, { color: t.textSecondary }]}>{label}</Text>
        <Text style={[typography.caption, { color: t.text }]}>{current} / {target} {suffix}</Text>
      </View>
      <View style={[styles.barBg, { backgroundColor: t.cardElevated }]}>
        <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function CustomGoalCard({ goal, onDelete }: { goal: CustomGoal; onDelete: () => void }) {
  const t = useTheme();
  const setCurrent = useGoalsStore((s) => s.setCurrent);
  const pct = Math.min(1, goal.target > 0 ? goal.current / goal.target : 0);
  return (
    <Card style={{ marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Target size={18} color={t.accent} />
        <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>{goal.title}</Text>
        <Pressable onPress={() => { Alert.alert('Delete goal?', goal.title, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: onDelete }]); }}>
          <Trash2 size={16} color={t.textTertiary} />
        </Pressable>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md }}>
        <Text style={[typography.caption, { color: t.textSecondary }]}>{goal.current} / {goal.target} {goal.unit}</Text>
        <View style={[styles.barBg, { flex: 1 }]}>
          <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: t.accent }]} />
        </View>
        <Pressable onPress={() => setCurrent(goal.id, goal.current + 1)} style={[styles.stepBtn, { backgroundColor: t.cardElevated }]}>
          <Text style={[typography.caption, { color: t.accent }]}>+1</Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  targetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: { minWidth: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  barBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});
