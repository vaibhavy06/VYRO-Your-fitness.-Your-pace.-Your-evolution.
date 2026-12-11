import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Clock, Flame, Heart, Play, Repeat, Target, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import { Button, Card, Chip, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { AnimatedCard, FadeIn, SlideUp } from '../../src/components/AnimatedComponents';
import { radius, spacing, typography, useTheme, shadows } from '../../src/theme';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../../src/data/exercises';
import { WORKOUTS } from '../../src/data/workouts';
import { IMAGES, workoutImage } from '../../src/data/images';
import { getFavourites, toggleFavourite } from '../../src/db/repositories';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../../src/theme';

export default function WorkoutDetail() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const workout = WORKOUTS.find((w) => w.id === id);
  const [fav, setFav] = useState(false);

  const load = useCallback(async () => {
    if (!workout) return;
    setFav((await getFavourites()).includes(workout.id));
  }, [workout]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (!workout) {
    return (
      <Screen>
        <EmptyState title="Workout not found" message="This workout may have been removed." action={{ label: 'Back', onPress: () => router.back() }} />
      </Screen>
    );
  }

  const totalSets = workout.exercises.reduce((a, e) => a + e.sets, 0);
  const workoutImg = IMAGES[workoutImage(workout)];

  return (
    <Screen scroll padded={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero with image */}
        <View style={styles.heroContainer}>
          <ExpoImage source={workoutImg} style={styles.heroImage} contentFit="cover" />
          <LinearGradient
            colors={['transparent', t.overlay, t.bg]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.heroOverlay}
          />
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <View style={[styles.backIcon, { backgroundColor: t.overlay }]}>
              <ChevronLeft size={24} color={t.text} />
            </View>
          </Pressable>
          <Pressable
            onPress={async () => {
              if (useSettingsStore.getState().hapticsEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setFav(await toggleFavourite(workout.id));
            }}
            style={styles.favBtn}
          >
            <View style={[styles.favIcon, { backgroundColor: t.overlay }]}>
              <Heart size={24} color={fav ? t.error : t.text} fill={fav ? t.error : 'transparent'} />
            </View>
          </Pressable>
          <View style={styles.heroContent}>
            <View style={[styles.badge, { backgroundColor: t.accent }]}>
              <Text style={[typography.label, { color: t.onAccent }]}>{MUSCLE_LABELS[workout.focus]}</Text>
            </View>
            <Text style={[typography.display, { color: t.text, marginTop: spacing.md }]}>{workout.name}</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs }]}>{workout.description}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <StatItem icon={<Clock size={20} color={t.accent} />} label="Duration" value={`${workout.estimatedMinutes} min`} />
          <StatItem icon={<Repeat size={20} color={t.accentSecondary} />} label="Exercises" value={`${workout.exercises.length} · ${totalSets} sets`} />
          <StatItem icon={<Flame size={20} color={t.warning} />} label="Calories" value={`${workout.caloriesMin}–${workout.caloriesMax}`} />
          <StatItem icon={<Target size={20} color={t.success} />} label="Level" value={workout.difficulty} />
        </View>

        {/* Equipment tags */}
        <View style={styles.tagsContainer}>
          <Chip label={MUSCLE_LABELS[workout.focus]} active />
          {workout.equipment.map((e) => <Chip key={e} label={EQUIPMENT_LABELS[e as keyof typeof EQUIPMENT_LABELS] ?? e} />)}
        </View>

        {/* Exercises */}
        <View style={styles.exercisesSection}>
          <SectionTitle title="Exercises" />
          {workout.exercises.map((we, i) => {
            const ex = EXERCISES.find((e) => e.id === we.exerciseId);
            if (!ex) return null;
            return (
              <AnimatedCard key={`${we.exerciseId}-${i}`} style={styles.exRow} onPress={() => router.push(`/exercise/${ex.id}`)} delay={i * 50}>
                <View style={styles.exNumber}>
                  <Text style={[typography.title, { color: t.accent }]}>{i + 1}</Text>
                </View>
                <View style={[styles.exIcon, { backgroundColor: t.cardElevated }]}>
                  <ExerciseIcon name={ex.icon} size={24} color={t.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyStrong, { color: t.text }]}>{ex.name}</Text>
                  <Text style={[typography.caption, { color: t.textSecondary, marginTop: 4 }]}>
                    {we.sets} × {ex.kind === 'timed' ? `${we.durationSec ?? 30}s` : `${we.reps ?? 10} reps`} · rest {we.restSec}s
                  </Text>
                </View>
              </AnimatedCard>
            );
          })}
        </View>

        {/* Footer button */}
        <View style={styles.footer}>
          <Button
            title="Start workout"
            icon={<Play size={20} color={t.onAccent} fill={t.onAccent} />}
            onPress={() => router.push(`/player/${workout.id}`)}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

function StatItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={styles.statItem}>
      <View style={[styles.statIcon, { backgroundColor: t.cardElevated }]}>
        {icon}
      </View>
      <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.xs }]}>{label}</Text>
      <Text style={[typography.bodyStrong, { color: t.text, marginTop: 2 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroContainer: { height: 280, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  backBtn: { position: 'absolute', top: spacing.xl, left: spacing.lg, zIndex: 10 },
  backIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  favBtn: { position: 'absolute', top: spacing.xl, right: spacing.lg, zIndex: 10 },
  favIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  heroContent: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.xl },
  badge: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, borderRadius: radius.full },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.xl, marginHorizontal: spacing.lg },
  statItem: { alignItems: 'center', flex: 1 },
  statIcon: { width: 44, height: 44, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  tagsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg, marginBottom: spacing.xl },
  exercisesSection: { paddingHorizontal: spacing.lg },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm, padding: spacing.md },
  exNumber: { width: 32, height: 32, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  exIcon: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, paddingBottom: spacing.xxxxxl },
});
