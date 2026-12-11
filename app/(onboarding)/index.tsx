import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Dumbbell, Flame, Home, Trophy } from 'lucide-react-native';
import { Button, Field, Screen } from '../../src/components/ui';
import { radius, spacing, typography, useTheme } from '../../src/theme';
import { useProfileStore, type FitnessGoal, type ExperienceLevel, type Profile } from '../../src/store/profile';
import { useSettingsStore } from '../../src/theme';
import type { Equipment } from '../../src/data/exercises';
import { EQUIPMENT_LABELS } from '../../src/data/exercises';

const GOALS: { id: FitnessGoal; label: string; desc: string }[] = [
  { id: 'muscle_building', label: 'Muscle building', desc: 'Build size and strength' },
  { id: 'general_fitness', label: 'General fitness', desc: 'Overall health & energy' },
  { id: 'strength', label: 'Strength development', desc: 'Get stronger lifts' },
  { id: 'endurance', label: 'Endurance', desc: 'Cardio & stamina' },
  { id: 'weight_management', label: 'Weight management', desc: 'Steady, sustainable progress' },
  { id: 'flexibility', label: 'Flexibility', desc: 'Mobility & range of motion' },
  { id: 'consistency', label: 'Consistency', desc: 'Show up every week' },
];

const LEVELS: { id: ExperienceLevel; label: string; desc: string }[] = [
  { id: 'beginner', label: 'Beginner', desc: 'New to structured training' },
  { id: 'intermediate', label: 'Intermediate', desc: 'Training regularly for months' },
  { id: 'advanced', label: 'Advanced', desc: 'Years of consistent training' },
];

const EQUIPMENT_OPTIONS: Equipment[] = ['none', 'dumbbell', 'barbell', 'bench', 'pullup_bar', 'band', 'mat'];
const TIMES = ['Morning', 'Afternoon', 'Evening'];
const TOTAL_STEPS = 7;

export default function Onboarding() {
  const t = useTheme();
  const router = useRouter();
  const profile = useProfileStore();
  const updateProfile = useProfileStore((s) => s.update);
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding);
  const setUnits = useSettingsStore((s) => s.update);

  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Partial<Profile>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const d = { ...profile, ...draft };
  const set = (patch: Partial<Profile>) => setDraft((prev) => ({ ...prev, ...patch }));

  const next = () => {
    if (step === 1) {
      const e: Record<string, string> = {};
      if (!d.name?.trim()) e.name = 'Please enter your name';
      if (d.age != null && (d.age < 10 || d.age > 100)) e.age = 'Enter a valid age';
      if (d.heightCm != null && (d.heightCm < 100 || d.heightCm > 230)) e.heightCm = 'Enter height in cm (e.g. 175)';
      if (d.weightKg != null && (d.weightKg < 30 || d.weightKg > 300)) e.weightKg = 'Enter weight in kg (e.g. 70)';
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    if (step < TOTAL_STEPS - 1) setStep(step + 1);
    else finish();
  };

  const finish = () => {
    updateProfile(draft);
    if (draft.age != null || draft.heightCm != null) {
      // units already stored via settings
    }
    completeOnboarding();
    router.replace('/(tabs)');
  };

  const toggleEquipment = (eq: Equipment) => {
    const cur = d.equipment ?? [];
    const nextEq = eq === 'none'
      ? ['none']
      : cur.includes(eq)
        ? cur.filter((x) => x !== eq)
        : [...cur.filter((x) => x !== 'none'), eq];
    set({ equipment: nextEq.length ? nextEq : ['none'] });
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.center}>
            <View style={[styles.logo, { backgroundColor: t.accent }]}>
              <Dumbbell size={44} color={t.onAccent} strokeWidth={2.2} />
            </View>
            <Text style={[typography.display, { color: t.text, marginTop: spacing.xl }]}>VAIBHAV FIT</Text>
            <Text style={[typography.body, { color: t.accent, marginTop: spacing.sm }]}>
              Build strength. Track progress. Become better.
            </Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.lg, textAlign: 'center', paddingHorizontal: spacing.xl }]}>
              Your personalized fitness companion — workouts, activity tracking, analytics and goals, all in one place.
            </Text>
          </View>
        );
      case 1:
        return (
          <View>
            <Text style={[typography.title, { color: t.text }]}>About you</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, marginBottom: spacing.xl }]}>
              Used only for personalization. You can change everything later.
            </Text>
            <Field label="Name" value={d.name ?? ''} onChangeText={(v) => set({ name: v })} placeholder="Your name" error={errors.name} autoCapitalize="words" />
            <Field label="Age" value={d.age?.toString() ?? ''} onChangeText={(v) => set({ age: v ? parseInt(v, 10) : null })} placeholder="e.g. 20" keyboardType="number-pad" error={errors.age} />
            <Field label="Height (cm)" value={d.heightCm?.toString() ?? ''} onChangeText={(v) => set({ heightCm: v ? parseInt(v, 10) : null })} placeholder="e.g. 175" keyboardType="number-pad" error={errors.heightCm} />
            <Field label="Weight (kg)" value={d.weightKg?.toString() ?? ''} onChangeText={(v) => set({ weightKg: v ? parseFloat(v) : null })} placeholder="e.g. 70" keyboardType="decimal-pad" error={errors.weightKg} />
          </View>
        );
      case 2:
        return (
          <View>
            <Text style={[typography.title, { color: t.text }]}>What's your goal?</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              We'll tailor workout recommendations to this.
            </Text>
            {GOALS.map((g) => (
              <OptionCard key={g.id} active={d.goal === g.id} title={g.label} desc={g.desc} onPress={() => set({ goal: g.id })} />
            ))}
          </View>
        );
      case 3:
        return (
          <View>
            <Text style={[typography.title, { color: t.text }]}>Experience level</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Be honest — it keeps workouts safe and effective.
            </Text>
            {LEVELS.map((l) => (
              <OptionCard key={l.id} active={d.experience === l.id} title={l.label} desc={l.desc} onPress={() => set({ experience: l.id })} />
            ))}
          </View>
        );
      case 4:
        return (
          <View>
            <Text style={[typography.title, { color: t.text }]}>Workout preferences</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Help us suggest the right workouts for your schedule.
            </Text>
            <Text style={[typography.caption, { color: t.textSecondary, marginBottom: spacing.sm }]}>Days per week</Text>
            <View style={styles.row}>
              {[2, 3, 4, 5, 6].map((n) => (
                <Chip key={n} label={`${n}`} active={d.workoutDaysPerWeek === n} onPress={() => set({ workoutDaysPerWeek: n })} />
              ))}
            </View>
            <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Session length</Text>
            <View style={styles.row}>
              {[15, 20, 30, 45, 60].map((n) => (
                <Chip key={n} label={`${n} min`} active={d.workoutMinutes === n} onPress={() => set({ workoutMinutes: n })} />
              ))}
            </View>
            <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Where do you train?</Text>
            <View style={styles.row}>
              <Chip label="Home" icon={<Home size={14} color={d.location === 'home' ? t.accent : t.textSecondary} />} active={d.location === 'home'} onPress={() => set({ location: 'home' })} />
              <Chip label="Gym" icon={<Trophy size={14} color={d.location === 'gym' ? t.accent : t.textSecondary} />} active={d.location === 'gym'} onPress={() => set({ location: 'gym' })} />
            </View>
            <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Equipment available</Text>
            <View style={styles.rowWrap}>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <Chip key={eq} label={EQUIPMENT_LABELS[eq]} active={(d.equipment ?? []).includes(eq)} onPress={() => toggleEquipment(eq)} />
              ))}
            </View>
            <Text style={[typography.caption, { color: t.textSecondary, marginTop: spacing.lg, marginBottom: spacing.sm }]}>Preferred time</Text>
            <View style={styles.row}>
              {TIMES.map((tm) => (
                <Chip key={tm} label={tm} active={d.preferredTime === tm} onPress={() => set({ preferredTime: tm })} />
              ))}
            </View>
          </View>
        );
      case 5:
        return (
          <View>
            <Text style={[typography.title, { color: t.text }]}>Daily activity targets</Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Sensible defaults — adjust anytime in Goals.
            </Text>
            <TargetRow label="Daily steps" value={d.stepGoal ?? 8000} suffix="" onChange={(v) => set({ stepGoal: v })} min={2000} max={30000} step={500} />
            <TargetRow label="Workouts per week" value={d.workoutGoalPerWeek ?? 4} suffix="" onChange={(v) => set({ workoutGoalPerWeek: v })} min={1} max={7} step={1} />
            <TargetRow label="Active minutes / day" value={d.activeMinutesGoal ?? 30} suffix="" onChange={(v) => set({ activeMinutesGoal: v })} min={10} max={120} step={5} />
          </View>
        );
      default:
        return (
          <View style={styles.center}>
            <View style={[styles.logo, { backgroundColor: t.accentSoft }]}>
              <Flame size={44} color={t.accent} strokeWidth={2} />
            </View>
            <Text style={[typography.title, { color: t.text, marginTop: spacing.xl, textAlign: 'center' }]}>
              You're all set{d.name ? `, ${d.name.split(' ')[0]}` : ''}.
            </Text>
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.sm, textAlign: 'center', paddingHorizontal: spacing.xl }]}>
              We'll recommend {d.workoutMinutes ?? 30}-minute {d.workoutDaysPerWeek ?? 4}×/week sessions matched to your level and equipment. Your first workout is ready on the Home tab.
            </Text>
          </View>
        );
    }
  };

  return (
    <Screen padded={false}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((step + 1) / TOTAL_STEPS) * 100}%`, backgroundColor: t.accent }]} />
        </View>
      </View>
      <View style={{ flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xl }}>
        {renderStep()}
      </View>
      <View style={[styles.footer, { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl }]}>
        {step > 0 && step < TOTAL_STEPS - 1 ? (
          <Pressable onPress={() => setStep(step - 1)} style={styles.backBtn}>
            <ChevronLeft size={20} color={t.textSecondary} />
            <Text style={[typography.bodyStrong, { color: t.textSecondary }]}>Back</Text>
          </Pressable>
        ) : <View style={{ width: 60 }} />}
        <Button
          title={step === TOTAL_STEPS - 1 ? 'Start my journey' : step === 0 ? 'Get started' : 'Continue'}
          onPress={next}
          icon={step === 0 ? undefined : <ChevronRight size={18} color={t.onAccent} />}
        />
      </View>
    </Screen>
  );
}

function OptionCard({ active, title, desc, onPress }: { active?: boolean; title: string; desc: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.option, { backgroundColor: active ? t.accentSoft : t.card, borderColor: active ? t.accent : t.border }]}>
      <View style={{ flex: 1 }}>
        <Text style={[typography.bodyStrong, { color: active ? t.accent : t.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>{desc}</Text>
      </View>
      <View style={[styles.radio, { borderColor: active ? t.accent : t.border, backgroundColor: active ? t.accent : 'transparent' }]}>
        {active && <View style={[styles.radioDot, { backgroundColor: t.onAccent }]} />}
      </View>
    </Pressable>
  );
}

function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress: () => void; icon?: React.ReactNode }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.chip, { backgroundColor: active ? t.accentSoft : t.card, borderColor: active ? t.accent : t.border }]}>
      {icon}
      <Text style={[typography.caption, { color: active ? t.accent : t.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

function TargetRow({ label, value, suffix, onChange, min, max, step }: {
  label: string; value: number; suffix: string;
  onChange: (v: number) => void; min: number; max: number; step: number;
}) {
  const t = useTheme();
  return (
    <View style={[styles.targetRow, { backgroundColor: t.card, borderColor: t.border }]}>
      <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>{label}</Text>
      <View style={styles.stepper}>
        <Pressable onPress={() => onChange(Math.max(min, value - step))} style={[styles.stepBtn, { backgroundColor: t.cardElevated }]}>
          <Text style={[typography.heading, { color: t.text }]}>−</Text>
        </Pressable>
        <Text style={[typography.bodyStrong, { color: t.accent, minWidth: 64, textAlign: 'center' }]}>{value}{suffix}</Text>
        <Pressable onPress={() => onChange(Math.min(max, value + step))} style={[styles.stepBtn, { backgroundColor: t.cardElevated }]}>
          <Text style={[typography.heading, { color: t.text }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 96, height: 96, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  progressTrack: { height: 4, borderRadius: 2, backgroundColor: 'rgba(128,128,128,0.2)', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 60 },
  option: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, marginBottom: spacing.sm },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 8, height: 8, borderRadius: 4 },
  row: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  rowWrap: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1 },
  targetRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, borderRadius: radius.md, borderWidth: 1, marginBottom: spacing.sm },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
