import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, Clock, Flame, Heart, Play, Repeat, Target } from 'lucide-react-native';
import { Button, Card, Chip, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { radius, spacing, typography, useTheme } from '../../src/theme';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../../src/data/exercises';
import { WORKOUTS } from '../../src/data/workouts';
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

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={styles.back}>
        <ChevronLeft size={24} color={t.text} />
      </Pressable>

      <View style={[styles.hero, { backgroundColor: t.accentSoft }]}>
        <ExerciseIcon name={EXERCISES.find((e) => e.id === workout.exercises[0]?.exerciseId)?.icon ?? 'dumbbell'} size={48} color={t.accent} />
        <Text style={[typography.display, { color: t.text, marginTop: spacing.md }]}>{workout.name}</Text>
        <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>{workout.description}</Text>
      </View>

      <View style={styles.metaRow}>
        <Meta icon={<Clock size={14} color={t.accent} />} text={`${workout.estimatedMinutes} min`} />
        <Meta icon={<Repeat size={14} color={t.accentSecondary} />} text={`${workout.exercises.length} exercises · ${totalSets} sets`} />
        <Meta icon={<Flame size={14} color={t.warning} />} text={`${workout.caloriesMin}–${workout.caloriesMax} kcal est.`} />
        <Meta icon={<Target size={14} color={t.success} />} text={workout.difficulty} />
      </View>

      <View style={styles.chipRow}>
        <Chip label={MUSCLE_LABELS[workout.focus]} active />
        {workout.equipment.map((e) => <Chip key={e} label={EQUIPMENT_LABELS[e as keyof typeof EQUIPMENT_LABELS] ?? e} />)}
      </View>

      <SectionTitle title="Exercises" />
      {workout.exercises.map((we, i) => {
        const ex = EXERCISES.find((e) => e.id === we.exerciseId);
        if (!ex) return null;
        return (
          <Card key={`${we.exerciseId}-${i}`} style={styles.exRow} onPress={() => router.push(`/exercise/${ex.id}`)}>
            <View style={[styles.exIcon, { backgroundColor: t.cardElevated }]}>
              <ExerciseIcon name={ex.icon} size={20} color={t.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: t.text }]}>{ex.name}</Text>
              <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>
                {we.sets} × {ex.kind === 'timed' ? `${we.durationSec ?? 30}s` : `${we.reps ?? 10} reps`} · rest {we.restSec}s
              </Text>
            </View>
            <Text style={[typography.caption, { color: t.textTertiary }]}>{i + 1}</Text>
          </Card>
        );
      })}

      <View style={styles.footer}>
        <Pressable
          onPress={async () => {
            if (useSettingsStore.getState().hapticsEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setFav(await toggleFavourite(workout.id));
          }}
          style={[styles.favBtn, { borderColor: fav ? t.error : t.border, backgroundColor: fav ? 'rgba(255,116,116,0.1)' : 'transparent' }]}
        >
          <Heart size={22} color={fav ? t.error : t.textSecondary} fill={fav ? t.error : 'transparent'} />
        </Pressable>
        <Button title="Start workout" icon={<Play size={18} color={t.onAccent} fill={t.onAccent} />} onPress={() => router.push(`/player/${workout.id}`)} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

function Meta({ icon, text }: { icon: React.ReactNode; text: string }) {
  const t = useTheme();
  return (
    <View style={styles.meta}>
      {icon}
      <Text style={[typography.caption, { color: t.textSecondary }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  hero: { alignItems: 'center', padding: spacing.xl, borderRadius: radius.xl, marginBottom: spacing.lg },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginBottom: spacing.md },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm, padding: spacing.md },
  exIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg, marginBottom: spacing.xl },
  favBtn: { width: 52, height: 52, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
