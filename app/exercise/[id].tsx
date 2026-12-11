import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AlertTriangle, ChevronLeft, HeartPulse, Info, Wind, XCircle } from 'lucide-react-native';
import { Button, Card, Chip, EmptyState, Screen, SectionTitle } from '../../src/components/ui';
import { ExerciseIcon } from '../../src/components/ExerciseIcon';
import { radius, spacing, typography, useTheme } from '../../src/theme';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS, exerciseById } from '../../src/data/exercises';

export default function ExerciseDetail() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ex = exerciseById(id ?? '');

  if (!ex) {
    return (
      <Screen>
        <EmptyState title="Exercise not found" action={{ label: 'Go back', onPress: () => router.back() }} />
      </Screen>
    );
  }

  const related = EXERCISES.filter((e) => e.muscle === ex.muscle && e.id !== ex.id).slice(0, 4);

  return (
    <Screen>
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
      </View>

      <View style={[styles.hero, { backgroundColor: t.accentSoft }]}>
        <View style={[styles.heroIcon, { backgroundColor: t.card }]}>
          <ExerciseIcon name={ex.icon} size={44} color={t.accent} />
        </View>
        <Text style={[typography.display, { color: t.text, marginTop: spacing.md, textAlign: 'center' }]}>{ex.name}</Text>
        <View style={styles.chipRow}>
          <Chip label={MUSCLE_LABELS[ex.muscle]} active />
          <Chip label={ex.difficulty} />
          <Chip label={ex.kind === 'timed' ? 'Timed' : 'Reps'} />
        </View>
      </View>

      <SectionTitle title="Target muscles" />
      <View style={styles.chipRow}>
        {ex.secondary.length ? ex.secondary.map((m) => <Chip key={m} label={MUSCLE_LABELS[m]} />) : <Chip label="Primary only" />}
        {ex.equipment.map((e) => <Chip key={e} label={EQUIPMENT_LABELS[e]} />)}
      </View>

      <SectionTitle title="How to perform" />
      <Card>
        {ex.instructions.map((step, i) => (
          <View key={i} style={styles.stepRow}>
            <View style={[styles.stepNum, { backgroundColor: t.accentSoft }]}>
              <Text style={[typography.caption, { color: t.accent, fontWeight: '700' }]}>{i + 1}</Text>
            </View>
            <Text style={[typography.body, { color: t.text, flex: 1 }]}>{step}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Breathing" />
      <Card style={styles.tipCard}>
        <Wind size={18} color={t.accentSecondary} />
        <Text style={[typography.body, { color: t.textSecondary, flex: 1, marginLeft: spacing.sm }]}>{ex.breathing}</Text>
      </Card>

      <SectionTitle title="Common mistakes" />
      <Card>
        {ex.mistakes.map((m, i) => (
          <View key={i} style={styles.bulletRow}>
            <XCircle size={16} color={t.warning} />
            <Text style={[typography.body, { color: t.textSecondary, flex: 1, marginLeft: spacing.sm }]}>{m}</Text>
          </View>
        ))}
      </Card>

      <SectionTitle title="Safety" />
      <Card style={[styles.tipCard, { borderColor: t.error }]}>
        <AlertTriangle size={18} color={t.error} />
        <View style={{ flex: 1, marginLeft: spacing.sm }}>
          {ex.safety.map((s, i) => (
            <Text key={i} style={[typography.body, { color: t.textSecondary, marginTop: i ? spacing.xs : 0 }]}>• {s}</Text>
          ))}
          <Text style={[typography.caption, { color: t.textTertiary, marginTop: spacing.sm }]}>
            General guidance only — not medical advice. Consult a professional for health concerns.
          </Text>
        </View>
      </Card>

      {related.length > 0 && (
        <>
          <SectionTitle title={`More ${MUSCLE_LABELS[ex.muscle].toLowerCase()}`} />
          <View style={styles.chipRow}>
            {related.map((r) => (
              <Chip key={r.id} label={r.name} onPress={() => router.replace(`/exercise/${r.id}`)} />
            ))}
          </View>
        </>
      )}
      <View style={{ height: spacing.xxl }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', marginBottom: spacing.sm },
  hero: { alignItems: 'center', padding: spacing.xl, borderRadius: radius.xl, marginBottom: spacing.lg },
  heroIcon: { width: 88, height: 88, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm, marginBottom: spacing.sm },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.md },
  stepNum: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  tipCard: { flexDirection: 'row', alignItems: 'center' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.sm },
});
