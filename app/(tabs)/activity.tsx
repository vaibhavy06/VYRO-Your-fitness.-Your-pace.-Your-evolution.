import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BarChart3, Footprints, HeartPulse, Plus, Timer, Watch } from 'lucide-react-native';
import { Button, Card, Chip, Field, Screen, SectionTitle, StatCard } from '../../src/components/ui';
import { AnimatedCard, AnimatedStatCard, FadeIn, SlideUp } from '../../src/components/AnimatedComponents';
import { radius, spacing, typography, useTheme, useSettingsStore, shadows } from '../../src/theme';
import { addActivity, getActivityForDate, getActivityRange, type ActivityRow } from '../../src/db/repositories';
import { buildDailyStats, dateKey, todayKey } from '../../src/utils/stats';
import { getSessions, type SessionRow } from '../../src/db/repositories';
import { Platform } from 'react-native';

export default function ActivityScreen() {
  const t = useTheme();
  const [today, setToday] = useState<ActivityRow | null>(null);
  const [week, setWeek] = useState<ReturnType<typeof buildDailyStats>>([]);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ steps: '', activeMinutes: '', calories: '' });
  const healthEnabled = useSettingsStore((s) => s.healthKitEnabled);
  const setHealth = useSettingsStore((s) => s.update);

  const load = useCallback(async () => {
    const tk = todayKey();
    setToday(await getActivityForDate(tk));
    const start = dateKey(new Date(Date.now() - 6 * 86400000));
    const act = await getActivityRange(start, tk);
    const sess = await getSessions(50);
    setSessions(sess);
    setWeek(buildDailyStats(act, sess, 7));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const submit = async () => {
    const steps = parseInt(form.steps || '0', 10);
    const mins = parseInt(form.activeMinutes || '0', 10);
    const cal = parseInt(form.calories || '0', 10);
    if (!steps && !mins && !cal) {
      Alert.alert('Nothing to log', 'Enter at least one value.');
      return;
    }
    await addActivity(todayKey(), {
      steps: isNaN(steps) ? 0 : steps,
      active_minutes: isNaN(mins) ? 0 : mins,
      calories: isNaN(cal) ? 0 : cal,
    }, 'manual');
    setForm({ steps: '', activeMinutes: '', calories: '' });
    setShowForm(false);
    load();
  };

  const todaySessions = sessions.filter((s) => new Date(s.started_at).toISOString().slice(0, 10) === todayKey());

  return (
    <Screen scroll padded={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <FadeIn>
          <Text style={[typography.display, { color: t.text, paddingHorizontal: spacing.lg, paddingTop: spacing.lg }]}>Activity</Text>
          <Text style={[typography.body, { color: t.textSecondary, marginTop: 4, paddingHorizontal: spacing.lg, marginBottom: spacing.xl }]}>
            {today ? `Logged manually${today.source === 'device' ? ' + device' : ''}` : 'No data logged yet today'}
          </Text>
        </FadeIn>

        <View style={styles.grid}>
          <AnimatedStatCard label="Steps" value={today?.steps ?? 0} icon={<Footprints size={18} color={t.accentSecondary} />} delay={0} />
          <AnimatedStatCard label="Active min" value={today?.active_minutes ?? 0} unit="min" icon={<Timer size={18} color={t.accent} />} delay={50} />
          <AnimatedStatCard label="Calories" value={today?.calories ?? 0} unit="kcal" icon={<HeartPulse size={18} color={t.warning} />} delay={100} />
          <AnimatedStatCard label="Workouts" value={todaySessions.length} unit="sessions" icon={<BarChart3 size={18} color={t.success} />} delay={150} />
        </View>

        {/* Device integration */}
        <SlideUp delay={200}>
          <SectionTitle title="Device integration" />
          <AnimatedCard>
            <View style={styles.deviceRow}>
              <View style={[styles.deviceIcon, { backgroundColor: t.accentSoft }]}>
                <Watch size={24} color={t.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>
                  {Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect'}
                </Text>
                <Text style={[typography.caption, { color: t.textSecondary, marginTop: 4 }]}>
                  {healthEnabled
                    ? 'Enabled — sync requires a development build (not Expo Go). See docs.'
                    : 'Sync steps & workouts automatically. Requires a development build — Expo Go cannot access health data.'}
                </Text>
              </View>
              <Chip label={healthEnabled ? 'On' : 'Off'} active={healthEnabled} onPress={async () => {
                if (!healthEnabled) {
                  Alert.alert(
                    'Health integration',
                    'Automatic health sync needs an EAS development build with native HealthKit/Health Connect modules. Expo Go cannot support it. Enable anyway for when you install a dev build?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Enable', onPress: () => setHealth({ healthKitEnabled: true }) },
                    ],
                  );
                } else {
                  setHealth({ healthKitEnabled: false });
                }
              }} />
            </View>
            <Text style={[typography.caption, { color: t.textTertiary, marginTop: spacing.md }]}>
              All data you enter manually is labeled "manual". Nothing is tracked unless you log it or enable a working integration.
            </Text>
          </AnimatedCard>
        </SlideUp>

        {/* Manual log */}
        <SlideUp delay={300}>
          <SectionTitle title="Log activity" action={showForm ? 'Close' : 'Add'} onAction={() => setShowForm(!showForm)} />
          {showForm ? (
            <AnimatedCard>
              <Field label="Steps" value={form.steps} onChangeText={(v) => setForm({ ...form, steps: v })} keyboardType="number-pad" placeholder="e.g. 6500" />
              <Field label="Active minutes" value={form.activeMinutes} onChangeText={(v) => setForm({ ...form, activeMinutes: v })} keyboardType="number-pad" placeholder="e.g. 30" />
              <Field label="Calories (optional)" value={form.calories} onChangeText={(v) => setForm({ ...form, calories: v })} keyboardType="number-pad" placeholder="e.g. 250" />
              <Button title="Save activity" onPress={submit} />
            </AnimatedCard>
          ) : (
            <AnimatedCard onPress={() => setShowForm(true)}>
              <View style={styles.logRow}>
                <View style={[styles.plusIcon, { backgroundColor: t.accentSoft }]}>
                  <Plus size={20} color={t.accent} />
                </View>
                <Text style={[typography.bodyStrong, { color: t.text }]}>Log steps, minutes or calories</Text>
              </View>
            </AnimatedCard>
          )}
        </SlideUp>

        {/* This week */}
        <SlideUp delay={400}>
          <SectionTitle title="Last 7 days" />
          <AnimatedCard>
            {week.map((d, i) => (
              <View key={d.date} style={[styles.dayRow, { borderBottomColor: d.date === week[week.length - 1]?.date ? 'transparent' : t.borderSubtle }]}>
                <Text style={[typography.caption, { color: t.textSecondary, width: 80 }]}>
                  {new Date(d.date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' })}
                </Text>
                <Text style={[typography.caption, { color: t.text, flex: 1 }]}>{d.steps.toLocaleString()} steps</Text>
                <Text style={[typography.caption, { color: t.textTertiary }]}>{d.activeMinutes}m</Text>
                <Text style={[typography.caption, { color: t.textTertiary, width: 50, textAlign: 'right' }]}>{d.workouts}</Text>
              </View>
            ))}
          </AnimatedCard>
        </SlideUp>
        <View style={{ height: spacing.xxxxxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingHorizontal: spacing.lg, marginBottom: spacing.xl },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  deviceIcon: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  plusIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  dayRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, gap: spacing.sm },
});
