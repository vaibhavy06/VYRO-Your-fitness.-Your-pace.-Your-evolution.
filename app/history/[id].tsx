import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Button, Card, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { spacing, typography, useTheme } from '../../src/theme';
import { getSession, getSessionLogs, getWorkout } from '../../src/db/repositories';
import { WORKOUTS } from '../../src/data/workouts';
import { EXERCISES } from '../../src/data/exercises';
import { formatDateTime, formatDuration } from '../../src/utils/stats';

export default function HistoryDetail() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<{ session: any; workout: any; logs: any[] } | null>(null);

  useEffect(() => {
    (async () => {
      const session = await getSession(parseInt(id ?? '0', 10));
      if (!session) return;
      const workout = WORKOUTS.find((w) => w.id === session.workout_id) ?? null;
      const logs = await getSessionLogs(session.id);
      setData({ session, workout, logs });
    })();
  }, [id]);

  if (!data) return <Screen><Text style={{ color: t.text }}>Loading…</Text></Screen>;
  const { session, workout, logs } = data;
  if (!session) return <Screen><EmptyState title="Session not found" action={{ label: 'Back', onPress: () => router.back() }} /></Screen>;

  return (
    <Screen>
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
      </View>
      <Text style={[typography.display, { color: t.text }]}>{workout?.name ?? session.workout_id}</Text>
      <Text style={[typography.body, { color: t.textSecondary, marginTop: 4 }]}>
        {formatDateTime(session.started_at)} · {formatDuration(session.duration_sec)} · ~{session.calories} kcal
      </Text>

      <SectionTitle title="Logged sets" />
      {logs.length === 0 ? (
        <Card><Text style={[typography.body, { color: t.textSecondary }]}>No set-level data recorded for this session.</Text></Card>
      ) : (
        logs.map((l) => {
          const ex = EXERCISES.find((e) => e.id === l.exercise_id);
          return (
            <Card key={l.id} style={styles.logRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>{ex?.name ?? l.exercise_id}</Text>
                <Text style={[typography.caption, { color: t.textSecondary }]}>
                  Set {l.set_number} · {l.reps ? `${l.reps} reps` : l.duration_sec ? `${l.duration_sec}s` : ''}
                </Text>
              </View>
              <Text style={[typography.caption, { color: l.completed ? t.success : t.error }]}>{l.completed ? 'Done' : 'Skipped'}</Text>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', marginBottom: spacing.sm },
  logRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, padding: spacing.md },
});
