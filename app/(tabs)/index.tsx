import React, { useCallback, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { BarChart } from 'react-native-gifted-charts';
import { Activity, Bell, ChevronRight, Dumbbell, Flame, Footprints, Play, Timer, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import { Button, Card, EmptyState, ProgressRing, Screen, SectionTitle, StatCard } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { AnimatedCard, AnimatedStatCard, FadeIn, SlideUp, HeroCard } from '../../src/components/AnimatedComponents';
import { radius, spacing, typography, useTheme, shadows } from '../../src/theme';
import { useProfileStore } from '../../src/store/profile';
import { useSettingsStore } from '../../src/theme';
import { getActivityRange, getSessions, getWorkoutDatesSince, type ActivityRow, type SessionRow } from '../../src/db/repositories';
import { WORKOUTS, type Workout } from '../../src/data/workouts';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../../src/data/exercises';
import { IMAGES, workoutImage } from '../../src/data/images';
import { buildDailyStats, currentStreak, greeting, lastNDays, todayKey } from '../../src/utils/stats';

const QUOTES = [
  'Small steps every day become miles.',
  'The only bad workout is the one that did not happen.',
  'Discipline is choosing what you want most over what you want now.',
  'Your body can stand almost anything. It is your mind you have to convince.',
  'Progress, not perfection.',
  'Sweat is just weakness leaving the body.',
  'Train hard, recover harder.',
  'The best time to start was yesterday. The second best is now.',
];

export default function HomeScreen() {
  const t = useTheme();
  const router = useRouter();
  const profile = useProfileStore();
  const [activity, setActivity] = useState<ActivityRow[]>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const [workoutDates, setWorkoutDates] = useState<string[]>([]);

  const load = useCallback(async () => {
    const days = lastNDays(7);
    const act = await getActivityRange(days[0], days[6]);
    const sess = await getSessions(100);
    const dates = await getWorkoutDatesSince(365);
    setActivity(act);
    setSessions(sess);
    setWorkoutDates(dates);
    setStreak(currentStreak(dates));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = todayKey();
  const todayActivity = activity.find((a) => a.date === today);
  const todaySessions = sessions.filter((s) => {
    const d = new Date(s.started_at);
    return d.toISOString().slice(0, 10) === today;
  });

  const stats = useMemo(() => buildDailyStats(activity, sessions, 7), [activity, sessions]);
  const todayStats = stats[stats.length - 1];

  const recommended = useMemo(() => recommendWorkout(profile), [profile]);

  const stepsPct = Math.min(1, (todayStats.steps || 0) / Math.max(1, profile.stepGoal));
  const workoutPct = Math.min(1, todaySessions.length / Math.max(1, Math.ceil(profile.workoutGoalPerWeek / 7)));

  const quote = QUOTES[Math.floor(Date.now() / 86400000) % QUOTES.length];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <FadeIn delay={0}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.caption, { color: t.textSecondary }]}>{greeting()} · {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
              <Text style={[typography.display, { color: t.text, marginTop: 4 }]}>{profile.name || 'Athlete'}</Text>
            </View>
            <Pressable onPress={() => router.push('/settings')} style={[styles.avatar, { backgroundColor: t.card, borderColor: t.borderSubtle }]}>
              {profile.photoUri ? (
                <Image source={{ uri: profile.photoUri }} style={styles.avatarImg} />
              ) : (
                <Text style={[typography.title, { color: t.accent }]}>{(profile.name || 'V').charAt(0).toUpperCase()}</Text>
              )}
            </Pressable>
            <Pressable onPress={() => router.push('/settings')} style={[styles.bell, { backgroundColor: t.card, borderColor: t.borderSubtle }]}>
              <Bell size={20} color={t.textSecondary} />
            </Pressable>
          </View>
        </FadeIn>

        {/* Daily overview */}
        <View style={styles.grid}>
          <AnimatedStatCard
            label="Calories"
            value={todayStats.calories + todaySessions.reduce((a, s) => a + s.calories, 0)}
            icon={<Zap size={16} color={t.warning} />}
            delay={100}
          />
          <AnimatedStatCard
            label="Steps"
            value={todayStats.steps}
            icon={<Footprints size={16} color={t.accentSecondary} />}
            delay={150}
          />
          <AnimatedStatCard
            label="Active"
            value={todayStats.activeMinutes}
            unit="min"
            icon={<ActivityIcon />}
            delay={200}
          />
          <AnimatedStatCard
            label="Workouts"
            value={todaySessions.length}
            unit="done"
            icon={<Timer size={16} color={t.success} />}
            delay={250}
          />
        </View>

        {/* Hero workout card */}
        <SlideUp delay={300}>
          <SectionTitle title="Today's workout" action="See all" onAction={() => router.push('/(tabs)/workouts')} />
          {recommended ? (
            <HeroCard
              image={IMAGES[workoutImage(recommended)]}
              title={recommended.name}
              subtitle={`${recommended.estimatedMinutes} min · ${recommended.exercises.length} exercises · ${recommended.difficulty}`}
              badge={MUSCLE_LABELS[recommended.focus]}
              onPress={() => router.push(`/workout/${recommended.id}`)}
              style={{ marginBottom: spacing.xl }}
            />
          ) : (
            <EmptyState title="No workouts yet" message="Add workouts to see recommendations." />
          )}
        </SlideUp>

        {/* Activity rings */}
        <SlideUp delay={400}>
          <SectionTitle title="Daily progress" />
          <AnimatedCard style={styles.ringsCard}>
            <View style={styles.ringsRow}>
              <RingItem progress={stepsPct} label="Steps" value={`${Math.round(stepsPct * 100)}%`} color={t.accent} />
              <RingItem progress={workoutPct} label="Workout" value={todaySessions.length > 0 ? 'Done' : 'Pending'} color={t.accentSecondary} />
              <RingItem progress={Math.min(1, (todayStats.activeMinutes || 0) / Math.max(1, profile.activeMinutesGoal))} label="Active min" value={`${todayStats.activeMinutes}/${profile.activeMinutesGoal}`} color={t.success} />
            </View>
          </AnimatedCard>
        </SlideUp>

        {/* Weekly chart */}
        <SlideUp delay={500}>
          <SectionTitle title="This week" action="Progress" onAction={() => router.push('/(tabs)/progress')} />
          <AnimatedCard style={{ marginBottom: spacing.xl }}>
            <BarChart
              data={stats.map((d, i) => ({
                value: d.calories,
                label: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i],
                frontColor: d.date === today ? t.accent : t.cardElevated,
                topLabelComponent: () => null,
              }))}
              barWidth={22}
              spacing={14}
              roundedTop
              roundedBottom
              height={120}
              yAxisThickness={0}
              xAxisThickness={0}
              hideRules
              yAxisLabelWidth={0}
              noOfSections={3}
              maxValue={Math.max(...stats.map((d) => d.calories), 200)}
              yAxisTextStyle={{ color: t.textTertiary, fontSize: 10 }}
              xAxisLabelTextStyle={{ color: t.textSecondary, fontSize: 11 }}
              backgroundColor="transparent"
            />
            <Text style={[typography.caption, { color: t.textTertiary, textAlign: 'center', marginTop: spacing.sm }]}>
              Calories burned per day
            </Text>
          </AnimatedCard>
        </SlideUp>

        {/* Streak */}
        <SlideUp delay={600}>
          <SectionTitle title="Consistency" />
          <AnimatedCard onPress={() => router.push('/(tabs)/progress')}>
            <View style={styles.streakRow}>
              <View style={[styles.streakBadge, { backgroundColor: streak.current > 0 ? t.successSoft : t.cardElevated }]}>
                <Flame size={28} color={streak.current > 0 ? t.success : t.textTertiary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.heading, { color: t.text }]}>{streak.current}-day streak</Text>
                <Text style={[typography.caption, { color: t.textSecondary }]}>
                  Best: {streak.longest} days · {workoutDates.length} workouts this year
                </Text>
              </View>
              <ChevronRight size={20} color={t.textTertiary} />
            </View>
          </AnimatedCard>
        </SlideUp>

        {/* Quick actions */}
        <SlideUp delay={700}>
          <SectionTitle title="Quick actions" />
          <View style={styles.quickRow}>
            <QuickAction icon={<Play size={20} color={t.onAccent} fill={t.onAccent} />} label="Workout" bg={t.accent} onPress={() => recommended && router.push(`/player/${recommended.id}`)} />
            <QuickAction icon={<DumbbellIcon color={t.accent} />} label="Explore" bg={t.accentSoft} onPress={() => router.push('/(tabs)/workouts')} />
            <QuickAction icon={<Timer size={20} color={t.accentSecondary} />} label="Timer" bg={t.accentSoft} onPress={() => router.push('/(tabs)/activity')} />
            <QuickAction icon={<Footprints size={20} color={t.success} />} label="Log" bg={t.accentSoft} onPress={() => router.push('/(tabs)/activity')} />
          </View>
        </SlideUp>

        {/* Quote */}
        <SlideUp delay={800}>
          <AnimatedCard style={[styles.quoteCard, { borderColor: t.accent }]} delay={850}>
            <Text style={[typography.body, { color: t.textSecondary, fontStyle: 'italic' }]}>"{quote}"</Text>
          </AnimatedCard>
        </SlideUp>
      </ScrollView>
    </Screen>
  );
}

function ActivityIcon() {
  const t = useTheme();
  return <Activity size={16} color={t.accent} />;
}
function DumbbellIcon({ color }: { color: string }) {
  return <Dumbbell size={20} color={color} />;
}

function RingItem({ progress, label, value, color }: { progress: number; label: string; value: string; color: string }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <ProgressRing progress={progress} size={80} stroke={8} color={color}>
        <Text style={[typography.captionStrong, { color, fontWeight: '700' }]}>{value}</Text>
      </ProgressRing>
      <Text style={[typography.caption, { color: useTheme().textSecondary, marginTop: spacing.xs }]}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, bg, onPress }: { icon: React.ReactNode; label: string; bg: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.quick, { backgroundColor: bg }]}>
      {icon}
      <Text style={[typography.captionStrong, { color: bg === t.accent ? t.onAccent : t.text, marginTop: 6 }]}>{label}</Text>
    </Pressable>
  );
}

function recommendWorkout(profile: ReturnType<typeof useProfileStore.getState>): Workout | null {
  const eq = profile.equipment ?? ['none'];
  const levelOrder = { beginner: 0, intermediate: 1, advanced: 2 } as const;
  const userLevel = profile.experience ? levelOrder[profile.experience] : 0;
  const maxLevel = Math.min(2, userLevel + 1);
  const levelOrderArr: Workout['difficulty'][] = ['beginner', 'intermediate', 'advanced'];
  const maxDiff = levelOrderArr[maxLevel];

  const candidates = WORKOUTS.filter((w) => {
    const diffOk = levelOrderArr.indexOf(w.difficulty) <= levelOrderArr.indexOf(maxDiff);
    const equipOk = w.equipment.every((e) => eq.includes(e));
    const timeOk = w.estimatedMinutes <= Math.max(15, profile.workoutMinutes + 10);
    return diffOk && equipOk && timeOk;
  });
  const pool = candidates.length ? candidates : WORKOUTS.filter((w) => w.equipment.every((e) => eq.includes(e)));
  if (!pool.length) return WORKOUTS[0];
  // rotate daily among top candidates for variety
  const idx = Math.floor(Date.now() / 86400000) % Math.min(pool.length, 5);
  return pool[idx];
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl, paddingTop: spacing.xs },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatarImg: { width: '100%', height: '100%' },
  bell: { width: 42, height: 42, borderRadius: 21, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.xl },
  ringsCard: { marginBottom: spacing.xl },
  ringsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.md },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  streakBadge: { width: 56, height: 56, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  quickRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  quick: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg, borderRadius: radius.lg },
  quoteCard: { marginBottom: spacing.xxl },
});
