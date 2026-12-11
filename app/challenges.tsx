import React, { useCallback, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Flame, Trophy } from 'lucide-react-native';
import { Button, Card, Chip, EmptyState, Field, ProgressRing, Screen, SectionTitle } from '../src/components/ui';
import { radius, spacing, typography, useTheme } from '../src/theme';
import { deleteChallenge, enrollChallenge, getChallenges, getSessions, updateChallengeProgress, type ChallengeRow } from '../src/db/repositories';

interface ChallengeDef {
  id: string;
  name: string;
  kind: 'workouts' | 'days';
  target: number;
  days: number;
  desc: string;
}

const CHALLENGES: ChallengeDef[] = [
  { id: 'c_7consistency', name: '7-Day Consistency', kind: 'workouts', target: 5, days: 7, desc: 'Complete 5 workouts in 7 days.' },
  { id: 'c_14beginner', name: '14-Day Beginner', kind: 'workouts', target: 8, days: 14, desc: '8 workouts in 14 days — build the habit.' },
  { id: 'c_30workout', name: '30-Day Workout', kind: 'workouts', target: 12, days: 30, desc: '12 workouts in 30 days.' },
  { id: 'c_core', name: 'Core Strength', kind: 'workouts', target: 6, days: 14, desc: '6 core-focused sessions in 14 days.' },
  { id: 'c_mobility', name: 'Daily Mobility', kind: 'days', target: 7, days: 7, desc: 'Do mobility work 7 days in a row.' },
  { id: 'c_cardio', name: 'Weekly Cardio', kind: 'workouts', target: 3, days: 7, desc: '3 cardio sessions in a week.' },
];

const CORE_IDS = ['w_core_abs', 'w_mobility_flow', 'w_stretch_deep', 'w_beginner_quick'];
const CARDIO_IDS = ['w_cardio_burn', 'w_cardio_walk'];

export default function ChallengesScreen() {
  const t = useTheme();
  const router = useRouter();
  const [rows, setRows] = useState<ChallengeRow[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');

  const load = useCallback(async () => {
    setRows(await getChallenges());
    setSessions(await getSessions(500));
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const progressFor = (c: ChallengeRow | ChallengeDef): number => {
    const def = 'days' in c ? c : CHALLENGES.find((d) => d.id === c.id)!;
    const enrolled = 'start_date' in c ? c : null;
    const startMs = enrolled ? new Date(enrolled.start_date + 'T00:00:00').getTime() : Date.now() - def.days * 86400000;
    const endMs = startMs + def.days * 86400000;
    if (def.kind === 'workouts') {
      let count = sessions.filter((s) => s.completed && s.started_at >= startMs && s.started_at <= endMs).length;
      if (def.id === 'c_core') count = sessions.filter((s) => s.completed && s.started_at >= startMs && s.started_at <= endMs && CORE_IDS.includes(s.workout_id)).length;
      if (def.id === 'c_cardio') count = sessions.filter((s) => s.completed && s.started_at >= startMs && s.started_at <= endMs && CARDIO_IDS.includes(s.workout_id)).length;
      return count;
    }
    // days kind: count distinct workout days in window
    const dates = new Set(sessions.filter((s) => s.completed && s.started_at >= startMs && s.started_at <= endMs).map((s) => new Date(s.started_at).toISOString().slice(0, 10)));
    return dates.size;
  };

  const enroll = async (def: ChallengeDef) => {
    await enrollChallenge({ id: def.id, name: def.name, kind: def.kind, target: def.target });
    await updateChallengeProgress(def.id, 0, 'active');
    load();
  };

  const addCustom = async () => {
    if (!name.trim() || !target.trim()) return;
    await enrollChallenge({ id: `c_custom_${Date.now()}`, name: name.trim(), kind: 'workouts', target: parseInt(target, 10) || 1 });
    setName(''); setTarget(''); setShowAdd(false); load();
  };

  const enrolledIds = new Set(rows.map((r) => r.id));

  return (
    <Screen>
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
        <Text style={[typography.title, { color: t.text, flex: 1 }]}>Challenges</Text>
      </View>

      <SectionTitle title="Available challenges" action={showAdd ? 'Close' : 'Custom'} onAction={() => setShowAdd(!showAdd)} />
      {showAdd && (
        <Card style={{ marginBottom: spacing.md }}>
          <Field label="Challenge name" value={name} onChangeText={setName} placeholder="e.g. Summer shred" />
          <Field label="Target workouts" value={target} onChangeText={setTarget} keyboardType="number-pad" placeholder="10" />
          <Button title="Create challenge" onPress={addCustom} />
        </Card>
      )}

      {CHALLENGES.map((def) => {
        const row = rows.find((r) => r.id === def.id);
        const prog = progressFor(row ?? def);
        const pct = Math.min(1, prog / def.target);
        const done = row?.status === 'completed' || pct >= 1;
        return (
          <Card key={def.id} style={styles.chCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={[styles.chIcon, { backgroundColor: done ? t.accentSoft : t.cardElevated }]}>
                {done ? <Trophy size={22} color={t.accent} /> : <Flame size={22} color={t.warning} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>{def.name}</Text>
                <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>{def.desc}</Text>
                <Text style={[typography.caption, { color: t.textTertiary, marginTop: 4 }]}>
                  {prog}/{def.target} · {def.days} days
                </Text>
              </View>
              <ProgressRing progress={pct} size={52} stroke={6}>
                <Text style={[typography.caption, { color: t.accent, fontWeight: '700' }]}>{Math.round(pct * 100)}%</Text>
              </ProgressRing>
            </View>
            {row ? (
              <View style={styles.chActions}>
                <Chip label={row.status === 'completed' ? 'Completed' : `${def.days - Math.max(0, Math.floor((Date.now() - new Date(row.start_date + 'T00:00:00').getTime()) / 86400000))}d left`} active={row.status === 'completed'} />
                {row.status !== 'completed' && pct >= 1 && (
                  <Button title="Mark complete" variant="secondary" onPress={async () => { await updateChallengeProgress(row.id, prog, 'completed'); load(); }} />
                )}
              </View>
            ) : (
              <Button title="Join challenge" variant="secondary" onPress={() => enroll(def)} style={{ marginTop: spacing.md }} />
            )}
          </Card>
        );
      })}

      {rows.filter((r) => !CHALLENGES.find((c) => c.id === r.id)).map((r) => {
        const pct = Math.min(1, r.progress / r.target);
        return (
          <Card key={r.id} style={styles.chCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <View style={[styles.chIcon, { backgroundColor: t.cardElevated }]}>
                <Trophy size={20} color={t.accentSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>{r.name}</Text>
                <Text style={[typography.caption, { color: t.textSecondary }]}>{r.progress}/{r.target} · custom</Text>
              </View>
              <ProgressRing progress={pct} size={48} stroke={6}>
                <Text style={[typography.caption, { color: t.accentSecondary, fontWeight: '700' }]}>{Math.round(pct * 100)}%</Text>
              </ProgressRing>
            </View>
            <View style={styles.chActions}>
              <Button title="Leave" variant="ghost" onPress={async () => { await deleteChallenge(r.id); load(); }} />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  chCard: { marginBottom: spacing.md },
  chIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  chActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
});
