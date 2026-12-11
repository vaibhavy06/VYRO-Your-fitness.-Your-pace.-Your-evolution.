import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BarChart, LineChart, PieChart } from 'react-native-gifted-charts';
import { Button, Card, Chip, EmptyState, Screen, SectionTitle, StatCard } from '../../src/components/ui';
import { spacing, typography, useTheme } from '../../src/theme';
import { getActivityRange, getSessions, getWorkoutDatesSince, type ActivityRow, type SessionRow } from '../../src/db/repositories';
import { WORKOUTS } from '../../src/data/workouts';
import { buildDailyStats, dateKey, lastNDays } from '../../src/utils/stats';
import { useProfileStore } from '../../src/store/profile';

type Range = 7 | 30 | 90 | 0;

export default function ProgressScreen() {
  const t = useTheme();
  const profile = useProfileStore();
  const [range, setRange] = useState<Range>(7);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [activity, setActivity] = useState<ActivityRow[]>([]);

  const load = useCallback(async () => {
    const days = range === 0 ? 365 : range;
    const start = dateKey(new Date(Date.now() - (days - 1) * 86400000));
    const act = await getActivityRange(start, today());
    setActivity(act);
    setSessions(await getSessions(500));
  }, [range]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const days = range === 0 ? 365 : range;
  const filteredSessions = sessions.filter((s) => s.completed && Date.now() - s.started_at <= days * 86400000);
  const stats = useMemo(() => buildDailyStats(activity, filteredSessions, Math.min(days, 30)), [activity, filteredSessions, days]);

  const totalWorkouts = filteredSessions.length;
  const totalMinutes = filteredSessions.reduce((a, s) => a + Math.round(s.duration_sec / 60), 0);
  const totalCalories = filteredSessions.reduce((a, s) => a + s.calories, 0) + activity.reduce((a, x) => a + x.calories, 0);
  const activeMinutes = activity.reduce((a, x) => a + x.active_minutes, 0);
  const totalSteps = activity.reduce((a, x) => a + x.steps, 0);

  // comparison: this period vs previous equal period
  const prevStart = Date.now() - days * 2 * 86400000;
  const prevEnd = Date.now() - days * 86400000;
  const prevSessions = sessions.filter((s) => s.completed && s.started_at >= prevStart && s.started_at < prevEnd);
  const prevCalories = prevSessions.reduce((a, s) => a + s.calories, 0);
  const prevWorkouts = prevSessions.length;

  const muscleDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredSessions) {
      const w = WORKOUTS.find((x) => x.id === s.workout_id);
      if (w) map.set(w.focus, (map.get(w.focus) ?? 0) + 1);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [filteredSessions]);

  const pieColors = [t.accent, t.accentSecondary, t.success, t.warning, t.error, '#F472B6', '#38BDF8'];
  const weekLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const chartData = stats.slice(-7).map((d, i) => ({ value: d.calories, label: weekLabels[i] ?? '', frontColor: d.date === today() ? t.accent : t.cardElevated }));

  const hasData = totalWorkouts > 0 || totalSteps > 0;

  return (
    <Screen>
      <Text style={[typography.display, { color: t.text }]}>Progress</Text>
      <Text style={[typography.body, { color: t.textSecondary, marginTop: 2, marginBottom: spacing.md }]}>
        Analytics from your actual logged data
      </Text>

      <View style={styles.rangeRow}>
        {([7, 30, 90, 0] as Range[]).map((r) => (
          <Chip key={r} label={r === 0 ? 'All' : `${r}d`} active={range === r} onPress={() => setRange(r)} />
        ))}
      </View>

      {!hasData ? (
        <EmptyState
          title="Not enough data yet"
          message="Complete a workout or log some activity to see analytics here."
          action={{ label: 'Start a workout', onPress: () => {} }}
        />
      ) : (
        <>
          <View style={styles.grid}>
            <StatCard label="Workouts" value={totalWorkouts} />
            <StatCard label="Minutes" value={totalMinutes} unit="min" />
            <StatCard label="Calories" value={totalCalories} unit="kcal" />
            <StatCard label="Steps" value={totalSteps.toLocaleString()} />
          </View>

          {/* Comparisons */}
          <SectionTitle title="vs previous period" />
          <Card>
            <ComparisonRow label="Workouts" current={totalWorkouts} previous={prevWorkouts} />
            <ComparisonRow label="Calories" current={totalCalories} previous={prevCalories} />
          </Card>

          {/* Frequency chart */}
          <SectionTitle title="Workout calories — last 7 days" />
          <Card>
            <BarChart
              data={chartData}
              barWidth={20}
              spacing={12}
              roundedTop
              height={110}
              hideRules
              yAxisThickness={0}
              xAxisThickness={0}
              noOfSections={3}
              maxValue={Math.max(...chartData.map((d) => d.value), 200)}
              yAxisTextStyle={{ color: t.textTertiary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: t.textSecondary, fontSize: 11 }}
              backgroundColor="transparent"
            />
          </Card>

          {/* Active minutes trend */}
          <SectionTitle title="Active minutes trend" />
          <Card>
            <LineChart
              data={stats.slice(-14).map((d) => ({ value: d.activeMinutes + d.workoutMinutes }))}
              color={t.accent}
              thickness={2}
              height={110}
              hideRules
              yAxisThickness={0}
              xAxisThickness={0}
              noOfSections={3}
              yAxisTextStyle={{ color: t.textTertiary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: t.textSecondary, fontSize: 10 }}
              backgroundColor="transparent"
              curved
            />
          </Card>

          {/* Muscle distribution */}
          {muscleDist.length > 0 && (
            <>
              <SectionTitle title="Muscle group distribution" />
              <Card style={{ alignItems: 'center' }}>
                <PieChart
                  data={muscleDist.map((m, i) => ({ value: m.value, color: pieColors[i % pieColors.length], text: `${m.value}` }))}
                  donut
                  radius={70}
                  innerRadius={45}
                  centerLabelComponent={() => (
                    <Text style={[typography.heading, { color: t.text }]}>{totalWorkouts}</Text>
                  )}
                />
                <View style={styles.legend}>
                  {muscleDist.map((m, i) => (
                    <View key={m.name} style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: pieColors[i % pieColors.length] }]} />
                      <Text style={[typography.caption, { color: t.textSecondary }]}>{m.name}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            </>
          )}

          {/* Goal completion */}
          <SectionTitle title="Goal completion" />
          <Card>
            <GoalBar label={`Weekly workouts (${profile.workoutGoalPerWeek}/wk target)`} current={totalWorkouts} target={Math.max(1, profile.workoutGoalPerWeek)} color={t.accent} />
            <GoalBar label="Daily steps (avg)" current={Math.round(totalSteps / Math.max(1, activity.length))} target={profile.stepGoal} color={t.accentSecondary} />
            <GoalBar label="Active minutes total" current={activeMinutes} target={profile.activeMinutesGoal * Math.max(1, activity.length)} color={t.success} />
          </Card>
        </>
      )}
      <View style={{ height: spacing.xxl }} />
    </Screen>
  );
}

function today(): string {
  return dateKey(new Date());
}

function ComparisonRow({ label, current, previous }: { label: string; current: number; previous: number }) {
  const t = useTheme();
  const diff = current - previous;
  const pct = previous > 0 ? Math.round((diff / previous) * 100) : current > 0 ? 100 : 0;
  return (
    <View style={styles.compRow}>
      <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>{label}</Text>
      <Text style={[typography.caption, { color: t.textSecondary }]}>{previous} → {current}</Text>
      <Text style={[typography.caption, { color: diff >= 0 ? t.success : t.error, fontWeight: '700' }]}>
        {diff >= 0 ? '+' : ''}{pct}%
      </Text>
    </View>
  );
}

function GoalBar({ label, current, target, color }: { label: string; current: number; target: number; color: string }) {
  const t = useTheme();
  const pct = Math.min(1, target > 0 ? current / target : 0);
  return (
    <View style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={[typography.caption, { color: t.textSecondary }]}>{label}</Text>
        <Text style={[typography.caption, { color: t.text }]}>{current} / {target}</Text>
      </View>
      <View style={[styles.barBg, { backgroundColor: t.cardElevated }]}>
        <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rangeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.lg },
  compRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md, marginTop: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  barBg: { height: 8, borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});
