import React, { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Heart, Search, SlidersHorizontal } from 'lucide-react-native';
import { Card, Chip, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { radius, spacing, typography, useTheme } from '../../src/theme';
import { WORKOUTS, type Workout } from '../../src/data/workouts';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS, type Difficulty, type Equipment } from '../../src/data/exercises';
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
      <Text style={[typography.display, { color: t.text }]}>Workouts</Text>
      <Text style={[typography.body, { color: t.textSecondary, marginTop: 2, marginBottom: spacing.lg }]}>
        {WORKOUTS.length} routines · {EXERCISES.length} exercises
      </Text>

      {/* Search */}
      <View style={[styles.search, { backgroundColor: t.card, borderColor: t.border }]}>
        <Search size={18} color={t.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search workouts..."
          placeholderTextColor={t.textTertiary}
          style={[typography.body, { color: t.text, flex: 1, paddingVertical: spacing.sm }]}
        />
        <Pressable onPress={() => setShowFilters((s) => !s)}>
          <SlidersHorizontal size={18} color={showFilters ? t.accent : t.textTertiary} />
        </Pressable>
      </View>

      {/* Filters */}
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

      {/* Favourites */}
      {favWorkouts.length > 0 && !query && (
        <>
          <SectionTitle title="Favourites" />
          {favWorkouts.slice(0, 3).map((w) => (
            <WorkoutRow key={w.id} workout={w} fav onPress={() => router.push(`/workout/${w.id}`)} />
          ))}
        </>
      )}

      <SectionTitle title={query || focus || diff || equip ? 'Results' : 'All workouts'} />
      {filtered.length === 0 ? (
        <EmptyState title="No workouts found" message="Try adjusting your search or filters." />
      ) : (
        filtered.map((w) => <WorkoutRow key={w.id} workout={w} fav={favs.includes(w.id)} onPress={() => router.push(`/workout/${w.id}`)} />)
      )}
    </Screen>
  );
}

export function WorkoutRow({ workout, fav, onPress }: { workout: Workout; fav?: boolean; onPress: () => void }) {
  const t = useTheme();
  const totalSets = workout.exercises.reduce((a, e) => a + e.sets, 0);
  return (
    <Card style={styles.row} onPress={onPress}>
      <View style={[styles.thumb, { backgroundColor: fav ? 'rgba(255,116,116,0.12)' : t.accentSoft }]}>
        <ExerciseIcon name={EXERCISES.find((e) => e.id === workout.exercises[0]?.exerciseId)?.icon ?? 'dumbbell'} size={26} color={fav ? t.error : t.accent} />
        {fav && <Heart size={14} color={t.error} fill={t.error} style={{ position: 'absolute', top: 6, right: 6 }} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: t.text }]} numberOfLines={1}>{workout.name}</Text>
        <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]} numberOfLines={1}>{workout.description}</Text>
        <View style={styles.metaRow}>
          <Text style={[typography.caption, { color: t.accent }]}>{workout.estimatedMinutes} min</Text>
          <Text style={[typography.caption, { color: t.textTertiary }]}> · {workout.exercises.length} ex · {totalSets} sets</Text>
          <Text style={[typography.caption, { color: t.textTertiary }]}> · {workout.difficulty}</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm, padding: spacing.md },
  thumb: { width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
});
