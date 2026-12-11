import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Heart, Search, SlidersHorizontal } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import { Card, Chip, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { AnimatedCard, StaggeredContainer, FadeIn } from '../../src/components/AnimatedComponents';
import { radius, spacing, typography, useTheme, shadows } from '../../src/theme';
import { WORKOUTS, type Workout } from '../../src/data/workouts';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS, type Difficulty, type Equipment } from '../../src/data/exercises';
import { IMAGES, workoutImage } from '../../src/data/images';
import { getFavourites } from '../../src/db/repositories';

const DIFFS: Difficulty[] = ['beginner', 'intermediate', 'advanced'];
const EQUIP_OPTS: Equipment[] = ['none', 'dumbbell', 'barbell', 'bench', 'pullup_bar', 'band', 'mat'];

export default function WorkoutsScreen() {
  const t = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<string | null>(null);
  const [diff, setDiff] = useState<Difficulty | null>(null);
  const [equip, setEquip] = useState<Equipment | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [favs, setFavs] = useState<string[]>([]);
  const [recent, setRecent] = useState<Workout[]>([]);

  const load = useCallback(async () => {
    setFavs(await getFavourites());
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    return WORKOUTS.filter((w) => {
      if (query && !`${w.name} ${w.description} ${w.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (focus && w.focus !== focus) return false;
      if (diff && w.difficulty !== diff) return false;
      if (equip && !w.equipment.includes(equip)) return false;
      return true;
    });
  }, [query, focus, diff, equip]);

  const categories = useMemo(() => [...new Set(WORKOUTS.map((w) => w.focus))], []);
  const favWorkouts = WORKOUTS.filter((w) => favs.includes(w.id));

  return (
    <Screen>
      <FadeIn>
        <Text style={[typography.display, { color: t.text }]}>Explore</Text>
        <Text style={[typography.body, { color: t.textSecondary, marginTop: 4, marginBottom: spacing.xl }]}>
          {WORKOUTS.length} routines · {EXERCISES.length} exercises
        </Text>
      </FadeIn>

      {/* Search */}
      <FadeIn delay={100}>
        <View style={[styles.search, { backgroundColor: t.card, borderColor: t.borderSubtle }]}>
          <Search size={20} color={t.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search workouts..."
            placeholderTextColor={t.textTertiary}
            style={[typography.body, { color: t.text, flex: 1, paddingVertical: spacing.sm }]}
          />
          <Pressable onPress={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal size={20} color={showFilters ? t.accent : t.textTertiary} />
          </Pressable>
        </View>
      </FadeIn>

      {/* Filters */}
      <FadeIn delay={150}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: spacing.md }} contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}>
          <Chip label="All" active={focus === null && diff === null && equip === null} onPress={() => { setFocus(null); setDiff(null); setEquip(null); }} />
          {categories.map((c) => (
            <Chip key={c} label={MUSCLE_LABELS[c as keyof typeof MUSCLE_LABELS]} active={focus === c} onPress={() => setFocus(focus === c ? null : c)} />
          ))}
          {DIFFS.map((d) => (
            <Chip key={d} label={d} active={diff === d} onPress={() => setDiff(diff === d ? null : d)} />
          ))}
          {EQUIP_OPTS.map((e) => (
            <Chip key={e} label={EQUIPMENT_LABELS[e]} active={equip === e} onPress={() => setEquip(equip === e ? null : e)} />
          ))}
        </ScrollView>
      </FadeIn>

      {/* Favourites */}
      {favWorkouts.length > 0 && !query && (
        <>
          <SectionTitle title="Favourites" />
          <StaggeredContainer staggerDelay={50}>
            {favWorkouts.slice(0, 3).map((w) => (
              <WorkoutRow key={w.id} workout={w} fav onPress={() => router.push(`/workout/${w.id}`)} />
            ))}
          </StaggeredContainer>
        </>
      )}

      <SectionTitle title={query || focus || diff || equip ? 'Results' : 'All workouts'} />
      {filtered.length === 0 ? (
        <EmptyState title="No workouts found" message="Try adjusting your search or filters." />
      ) : (
        <StaggeredContainer staggerDelay={30}>
          {filtered.map((w) => <WorkoutRow key={w.id} workout={w} fav={favs.includes(w.id)} onPress={() => router.push(`/workout/${w.id}`)} />)}
        </StaggeredContainer>
      )}
    </Screen>
  );
}

export function WorkoutRow({ workout, fav, onPress }: { workout: Workout; fav?: boolean; onPress: () => void }) {
  const t = useTheme();
  const totalSets = workout.exercises.reduce((a, e) => a + e.sets, 0);
  const workoutImg = IMAGES[workoutImage(workout)];

  return (
    <AnimatedCard style={styles.row} onPress={onPress}>
      <View style={styles.imageContainer}>
        <ExpoImage source={workoutImg} style={styles.workoutImage} contentFit="cover" />
        <LinearGradient
          colors={['transparent', t.overlay]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.imageOverlay}
        />
        {fav && <Heart size={16} color={t.error} fill={t.error} style={styles.heartIcon} />}
      </View>
      <View style={styles.content}>
        <Text style={[typography.bodyStrong, { color: t.text }]} numberOfLines={1}>{workout.name}</Text>
        <Text style={[typography.caption, { color: t.textSecondary, marginTop: 4 }]} numberOfLines={2}>{workout.description}</Text>
        <View style={styles.metaRow}>
          <View style={[styles.tag, { backgroundColor: t.accentSoft }]}>
            <Text style={[typography.captionStrong, { color: t.accent }]}>{workout.estimatedMinutes} min</Text>
          </View>
          <Text style={[typography.caption, { color: t.textTertiary }]}>· {workout.exercises.length} ex · {totalSets} sets</Text>
          <Text style={[typography.caption, { color: t.textTertiary }]}>· {workout.difficulty}</Text>
        </View>
      </View>
    </AnimatedCard>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', marginBottom: spacing.sm, padding: 0, overflow: 'hidden', height: 100 },
  imageContainer: { width: 100, height: '100%', position: 'relative' },
  workoutImage: { width: '100%', height: '100%' },
  imageOverlay: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  heartIcon: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  content: { flex: 1, padding: spacing.md, justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: spacing.sm, gap: spacing.sm },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
});
