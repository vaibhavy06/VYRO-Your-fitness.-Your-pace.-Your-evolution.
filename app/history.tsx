import { Stack, useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { EmptyState, Screen } from '../src/components/ui';
import { spacing, typography, useTheme } from '../src/theme';
import { getSessions, type SessionRow } from '../src/db/repositories';
import { WORKOUTS } from '../src/data/workouts';
import { formatDateTime, formatDuration } from '../src/utils/stats';
import { useEffect, useState } from 'react';
import { Button, Card, SectionTitle } from '../src/components/ui';

export default function HistoryScreen() {
  const t = useTheme();
  const router = useRouter();
  const [sessions, setSessions] = useState<SessionRow[]>([]);

  useEffect(() => {
    getSessions(100).then(setSessions);
  }, []);

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: true, title: 'Workout history', headerStyle: { backgroundColor: t.bg }, headerTintColor: t.text, headerShadowVisible: false }} />
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
      </View>
      {sessions.length === 0 ? (
        <EmptyState title="No workouts yet" message="Completed sessions will appear here." />
      ) : (
        sessions.map((s) => {
          const w = WORKOUTS.find((x) => x.id === s.workout_id);
          return (
            <Card key={s.id} style={styles.row} onPress={() => router.push({ pathname: '/history/[id]', params: { id: String(s.id) } })}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>{w?.name ?? s.workout_id}</Text>
                <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>
                  {formatDateTime(s.started_at)} · {formatDuration(s.duration_sec)} · {s.exercises_done}/{s.exercises_total} exercises
                </Text>
              </View>
              <Text style={[typography.caption, { color: s.completed ? t.success : t.textTertiary }]}>
                {s.completed ? 'Done' : 'Partial'}
              </Text>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, padding: spacing.md },
});
