import React, { useState } from 'react';
import { Alert, Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Download, ExternalLink, Info, Moon, RotateCcw, Smartphone, Sun, Trash2 } from 'lucide-react-native';
import { Button, Card, Chip, Field, Screen, SectionTitle } from '../src/components/ui';
import { radius, spacing, typography, useTheme, useSettingsStore, type ThemeMode } from '../src/theme';
import { useProfileStore, defaultProfile } from '../src/store/profile';
import { getDb } from '../src/db/database';
import { scheduleDailyReminder, cancelDailyReminder, ensurePermission } from '../src/utils/notifications';
import Constants from 'expo-constants';

const THEMES: { id: ThemeMode; label: string; icon: React.ReactNode }[] = [];

export default function SettingsScreen() {
  const t = useTheme();
  const router = useRouter();
  const s = useSettingsStore();
  const profile = useProfileStore();
  const [restInput, setRestInput] = useState(String(s.restSeconds));
  const [reminderTime, setReminderTime] = useState(`${String(s.reminderHour).padStart(2, '0')}:${String(s.reminderMinute).padStart(2, '0')}`);

  const setTheme = (theme: ThemeMode) => s.setTheme(theme);

  const toggleReminder = async (enabled: boolean, kind: 'workout' | 'activity') => {
    const patch = kind === 'workout' ? { workoutReminderEnabled: enabled } : { activityReminderEnabled: enabled };
    s.update(patch);
    if (enabled) {
      const granted = await ensurePermission();
      if (!granted) {
        Alert.alert('Permission needed', 'Enable notifications in iOS Settings to receive reminders.');
        s.update(patch as any);
        return;
      }
      const [h, m] = reminderTime.split(':').map(Number);
      await scheduleDailyReminder(h || 18, m || 0, kind === 'workout' ? 'Time for your workout — you have got this.' : 'How are your steps today? Log your activity.');
    } else {
      await cancelDailyReminder();
    }
  };

  const exportData = async () => {
    try {
      const db = await getDb();
      const tables = ['workout_sessions', 'exercise_logs', 'activity_logs', 'milestones', 'challenges'];
      const dump: Record<string, unknown> = {};
      for (const tb of tables) {
        dump[tb] = await db.getAllAsync(`SELECT * FROM ${tb}`);
      }
      dump.profile = profile;
      dump.settings = {
        theme: s.theme, units: s.units, restSeconds: s.restSeconds,
        workoutReminderEnabled: s.workoutReminderEnabled, activityReminderEnabled: s.activityReminderEnabled,
      };
      await Share.share({ message: JSON.stringify(dump, null, 2), title: 'VAIBHAV FIT data export' });
    } catch (e) {
      Alert.alert('Export failed', 'Could not gather data for export.');
    }
  };

  const resetAll = () => {
    Alert.alert('Reset everything?', 'This deletes all workouts, activity, goals and settings. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset', style: 'destructive',
        onPress: async () => {
          const db = await getDb();
          await db.execAsync(`DELETE FROM exercise_logs; DELETE FROM workout_sessions; DELETE FROM activity_logs; DELETE FROM favourites; DELETE FROM milestones; DELETE FROM challenges;`);
          useProfileStore.getState().reset();
          useSettingsStore.getState().resetSettings();
          await cancelDailyReminder();
          Alert.alert('Done', 'All data cleared. Restart the app to see onboarding again.');
        },
      },
    ]);
  };

  return (
    <Screen>
      <View style={styles.topRow}>
        <Button title="" variant="ghost" onPress={() => router.back()} icon={<ChevronLeft size={22} color={t.text} />} style={{ paddingHorizontal: spacing.sm }} />
        <Text style={[typography.title, { color: t.text, flex: 1 }]}>Settings</Text>
      </View>

      <SectionTitle title="Appearance" />
      <Card>
        <Text style={[typography.caption, { color: t.textSecondary, marginBottom: spacing.sm }]}>Theme</Text>
        <View style={styles.chipRow}>
          {(['dark', 'light', 'system'] as ThemeMode[]).map((m) => (
            <Chip key={m} label={m[0].toUpperCase() + m.slice(1)} active={s.theme === m} onPress={() => setTheme(m)} />
          ))}
        </View>
        <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Units</Text>
        <View style={styles.chipRow}>
          <Chip label="Metric (kg, cm)" active={s.units === 'metric'} onPress={() => s.update({ units: 'metric' })} />
          <Chip label="Imperial (lb, ft)" active={s.units === 'imperial'} onPress={() => s.update({ units: 'imperial' })} />
        </View>
      </Card>

      <SectionTitle title="Workout" />
      <Card>
        <Field label="Default rest between sets (seconds)" value={restInput} onChangeText={(v) => { setRestInput(v); const n = parseInt(v, 10); if (!isNaN(n) && n >= 10 && n <= 300) s.update({ restSeconds: n }); }} keyboardType="number-pad" />
        <View style={styles.toggleRow}>
          <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>Sound effects</Text>
          <Chip label={s.soundEnabled ? 'On' : 'Off'} active={s.soundEnabled} onPress={() => s.update({ soundEnabled: !s.soundEnabled })} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>Haptic feedback</Text>
          <Chip label={s.hapticsEnabled ? 'On' : 'Off'} active={s.hapticsEnabled} onPress={() => s.update({ hapticsEnabled: !s.hapticsEnabled })} />
        </View>
      </Card>

      <SectionTitle title="Notifications" />
      <Card>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: t.text }]}>Workout reminder</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>Daily nudge to train</Text>
          </View>
          <Chip label={s.workoutReminderEnabled ? 'On' : 'Off'} active={s.workoutReminderEnabled} onPress={() => toggleReminder(!s.workoutReminderEnabled, 'workout')} />
        </View>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: t.text }]}>Activity reminder</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>Daily nudge to log activity</Text>
          </View>
          <Chip label={s.activityReminderEnabled ? 'On' : 'Off'} active={s.activityReminderEnabled} onPress={() => toggleReminder(!s.activityReminderEnabled, 'activity')} />
        </View>
        <Field label="Reminder time (HH:MM, 24h)" value={reminderTime} onChangeText={setReminderTime} placeholder="18:00" keyboardType="numbers-and-punctuation" />
        <Button title="Save reminder time" variant="secondary" onPress={async () => {
          const [h, m] = reminderTime.split(':').map(Number);
          if (isNaN(h) || isNaN(m) || h > 23 || m > 59) { Alert.alert('Invalid time'); return; }
          s.update({ reminderHour: h, reminderMinute: m });
          if (s.workoutReminderEnabled || s.activityReminderEnabled) {
            await scheduleDailyReminder(h, m, 'Time to move — VAIBHAV FIT');
          }
          Alert.alert('Saved', 'Reminder time updated.');
        }} />
      </Card>

      <SectionTitle title="Data & privacy" />
      <Card>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: t.text }]}>Apple Health / Health Connect</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>Requires a development build (not Expo Go)</Text>
          </View>
          <Chip label={s.healthKitEnabled ? 'On' : 'Off'} active={s.healthKitEnabled} onPress={() => s.update({ healthKitEnabled: !s.healthKitEnabled })} />
        </View>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: t.text }]}>Export my data</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>Share a JSON export of your records</Text>
          </View>
          <Pressable onPress={exportData} style={[styles.iconBtn, { backgroundColor: t.accentSoft }]}>
            <Download size={18} color={t.accent} />
          </Pressable>
        </View>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: t.error }]}>Reset all data</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>Delete everything and start over</Text>
          </View>
          <Pressable onPress={resetAll} style={[styles.iconBtn, { backgroundColor: 'rgba(255,116,116,0.12)' }]}>
            <Trash2 size={18} color={t.error} />
          </Pressable>
        </View>
      </Card>

      <SectionTitle title="About" />
      <Card>
        <View style={styles.aboutRow}>
          <Info size={18} color={t.accent} />
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Text style={[typography.bodyStrong, { color: t.text }]}>VAIBHAV FIT</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>v{Constants.expoConfig?.version ?? '1.0.0'} · Build strength. Track progress. Become better.</Text>
          </View>
        </View>
        <View style={styles.aboutRow}>
          <Smartphone size={18} color={t.accentSecondary} />
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <Text style={[typography.caption, { color: t.text }]}>Built by Vaibhav Yadav</Text>
            <Text style={[typography.caption, { color: t.textSecondary }]}>B.Tech CSE, MPGI · Research Intern, IIT Kanpur</Text>
          </View>
        </View>
        <Pressable onPress={() => Linking.openURL('https://github.com/vaibhavy06')} style={styles.aboutLink}>
          <Text style={[typography.caption, { color: t.accent }]}>github.com/vaibhavy06</Text>
          <ExternalLink size={12} color={t.accent} />
        </Pressable>
      </Card>
      <View style={{ height: spacing.xxl }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
  iconBtn: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  aboutRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  aboutLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
});
