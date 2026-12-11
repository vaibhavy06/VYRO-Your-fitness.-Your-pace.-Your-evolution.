import React, { useCallback, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Award, Briefcase, CalendarDays, ChevronRight, CodeXml, Edit3, ExternalLink, Flag, Settings, Target, Trophy } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Card, Chip, EmptyState, Field, Screen, SectionTitle } from '../../src/components/ui';
import { AnimatedCard, AnimatedStatCard, FadeIn, SlideUp } from '../../src/components/AnimatedComponents';
import { radius, spacing, typography, useTheme, shadows } from '../../src/theme';
import { useProfileStore, type Profile } from '../../src/store/profile';
import { getMilestones, getSessions, type SessionRow } from '../../src/db/repositories';
import { formatDate } from '../../src/utils/stats';
import { WORKOUTS } from '../../src/data/workouts';

const LEVEL_LABELS = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' } as const;
const GOAL_LABELS: Record<string, string> = {
  muscle_building: 'Muscle building', general_fitness: 'General fitness', strength: 'Strength',
  endurance: 'Endurance', weight_management: 'Weight management', flexibility: 'Flexibility', consistency: 'Consistency',
};

export default function ProfileScreen() {
  const t = useTheme();
  const router = useRouter();
  const profile = useProfileStore();
  const update = useProfileStore((s) => s.update);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Partial<Profile>>({});
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [milestones, setMilestones] = useState<{ id: number; created_at: number; title: string; note: string | null }[]>([]);

  const load = useCallback(async () => {
    setSessions(await getSessions(200));
    setMilestones(await getMilestones());
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const d = { ...profile, ...draft };
  const completedCount = sessions.filter((s) => s.completed).length;
  const totalMinutes = sessions.filter((s) => s.completed).reduce((a, s) => a + Math.round(s.duration_sec / 60), 0);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!res.canceled && res.assets[0]) update({ photoUri: res.assets[0].uri });
  };

  const saveEdit = () => {
    update(draft);
    setDraft({});
    setEditing(false);
  };

  return (
    <Screen scroll padded={false}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.headerContainer}>
          <FadeIn>
            <View style={styles.header}>
              <Pressable onPress={pickPhoto} style={[styles.avatar, { backgroundColor: t.card, borderColor: t.borderSubtle }]}>
                {profile.photoUri ? (
                  <Image source={{ uri: profile.photoUri }} style={styles.avatarImg} />
                ) : (
                  <Text style={[typography.display, { color: t.accent }]}>{(profile.name || 'V').charAt(0).toUpperCase()}</Text>
                )}
                <View style={[styles.editBadge, { backgroundColor: t.accent }]}>
                  <Edit3 size={12} color={t.onAccent} />
                </View>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={[typography.title, { color: t.text }]}>{profile.name || 'Athlete'}</Text>
                <Text style={[typography.caption, { color: t.textSecondary, marginTop: 4 }]}>
                  Fitness enthusiast · Building better habits
                </Text>
                <View style={styles.chipRow}>
                  {profile.experience && <Chip label={LEVEL_LABELS[profile.experience]} active />}
                  {profile.goal && <Chip label={GOAL_LABELS[profile.goal]} />}
                </View>
              </View>
              <Pressable onPress={() => router.push('/settings')} style={[styles.settingsBtn, { backgroundColor: t.card, borderColor: t.borderSubtle }]}>
                <Settings size={20} color={t.textSecondary} />
              </Pressable>
            </View>
          </FadeIn>
        </View>

        {/* Stats */}
        <SlideUp delay={100}>
          <View style={styles.statsRow}>
            <AnimatedStatCard label="Workouts" value={completedCount} icon={<Trophy size={18} color={t.accent} />} delay={0} />
            <AnimatedStatCard label="Minutes" value={totalMinutes} icon={<CalendarDays size={18} color={t.accentSecondary} />} delay={50} />
            <AnimatedStatCard label="Milestones" value={milestones.length} icon={<Award size={18} color={t.success} />} delay={100} />
          </View>
        </SlideUp>

        {/* About */}
        <SlideUp delay={200}>
          <SectionTitle title="About me" action={editing ? 'Save' : 'Edit'} onAction={() => (editing ? saveEdit() : setEditing(true))} />
          {editing ? (
            <AnimatedCard>
              <Field label="Name" value={d.name ?? ''} onChangeText={(v) => setDraft({ ...draft, name: v })} />
              <Field label="Bio" value={d.bio ?? ''} onChangeText={(v) => setDraft({ ...draft, bio: v })} multiline />
              <Field label="Education" value={d.education ?? ''} onChangeText={(v) => setDraft({ ...draft, education: v })} />
              <Field label="Research" value={d.research ?? ''} onChangeText={(v) => setDraft({ ...draft, research: v })} />
              <Field label="GitHub URL" value={d.githubUrl ?? ''} onChangeText={(v) => setDraft({ ...draft, githubUrl: v })} autoCapitalize="none" keyboardType="url" />
              <Field label="LinkedIn URL" value={d.linkedinUrl ?? ''} onChangeText={(v) => setDraft({ ...draft, linkedinUrl: v })} autoCapitalize="none" keyboardType="url" />
              <Field label="LeetCode URL" value={d.leetcodeUrl ?? ''} onChangeText={(v) => setDraft({ ...draft, leetcodeUrl: v })} autoCapitalize="none" keyboardType="url" />
              <Button title="Save changes" onPress={saveEdit} />
            </AnimatedCard>
          ) : (
            <AnimatedCard>
              <Text style={[typography.body, { color: t.textSecondary }]}>{profile.bio}</Text>
              <View style={styles.infoRow}>
                <Text style={[typography.caption, { color: t.textTertiary }]}>🎓</Text>
                <Text style={[typography.caption, { color: t.text, flex: 1 }]}>{profile.education}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={[typography.caption, { color: t.textTertiary }]}>🔬</Text>
                <Text style={[typography.caption, { color: t.text, flex: 1 }]}>{profile.research}</Text>
              </View>
              <View style={styles.chipRow}>
                {profile.interests.map((i) => <Chip key={i} label={i} />)}
              </View>
              <View style={styles.linkRow}>
                <LinkButton icon={<CodeXml size={16} color={t.textSecondary} />} label="GitHub" url={profile.githubUrl} />
                <LinkButton icon={<Briefcase size={16} color={t.textSecondary} />} label="LinkedIn" url={profile.linkedinUrl} />
                <LinkButton icon={<Trophy size={16} color={t.textSecondary} />} label="LeetCode" url={profile.leetcodeUrl} />
              </View>
            </AnimatedCard>
          )}
        </SlideUp>

        {/* Fitness info */}
        <SlideUp delay={300}>
          <SectionTitle title="Fitness info" action={editing ? undefined : 'Edit'} onAction={editing ? undefined : () => setEditing(true)} />
          <AnimatedCard>
            <InfoRow label="Height" value={profile.heightCm ? `${profile.heightCm} cm` : '—'} />
            <InfoRow label="Weight" value={profile.weightKg ? `${profile.weightKg} kg` : '—'} />
            <InfoRow label="Goal" value={profile.goal ? GOAL_LABELS[profile.goal] : '—'} />
            <InfoRow label="Level" value={profile.experience ? LEVEL_LABELS[profile.experience] : '—'} />
            <InfoRow label="Days / week" value={`${profile.workoutDaysPerWeek}`} />
            <InfoRow label="Session length" value={`${profile.workoutMinutes} min`} />
            <InfoRow label="Equipment" value={profile.equipment.map((e) => e).join(', ')} />
            {editing && (
              <View style={{ marginTop: spacing.md }}>
                <Field label="Height (cm)" value={d.heightCm?.toString() ?? ''} onChangeText={(v) => setDraft({ ...draft, heightCm: v ? parseFloat(v) : null })} keyboardType="decimal-pad" />
                <Field label="Weight (kg)" value={d.weightKg?.toString() ?? ''} onChangeText={(v) => setDraft({ ...draft, weightKg: v ? parseFloat(v) : null })} keyboardType="decimal-pad" />
              </View>
            )}
          </AnimatedCard>
        </SlideUp>

        {/* Milestones */}
        <SlideUp delay={400}>
          <SectionTitle title="Milestones & notes" action="Add" onAction={async () => {
            const title = 'Personal milestone';
            const { addMilestone } = await import('../../src/db/repositories');
            await addMilestone(title, 'Added from profile');
            load();
          }} />
          {milestones.length === 0 ? (
            <AnimatedCard><Text style={[typography.body, { color: t.textSecondary }]}>No milestones yet. Complete workouts and add reflections here.</Text></AnimatedCard>
          ) : (
            milestones.slice(0, 10).map((m, i) => (
              <AnimatedCard key={m.id} style={{ marginBottom: spacing.sm, padding: spacing.md }} delay={i * 30}>
                <Text style={[typography.bodyStrong, { color: t.text }]}>{m.title}</Text>
                {m.note && <Text style={[typography.caption, { color: t.textSecondary, marginTop: 2 }]}>{m.note}</Text>}
                <Text style={[typography.caption, { color: t.textTertiary, marginTop: 4 }]}>{formatDate(m.created_at)}</Text>
              </AnimatedCard>
            ))
          )}
        </SlideUp>

        {/* Quick links */}
        <SlideUp delay={500}>
          <SectionTitle title="More" />
          <AnimatedCard style={{ padding: 0 }}>
            <MenuRow icon={<Flag size={20} color={t.accent} />} label="Goals" onPress={() => router.push('/goals')} />
            <MenuRow icon={<Trophy size={20} color={t.warning} />} label="Challenges" onPress={() => router.push('/challenges')} />
            <MenuRow icon={<Award size={20} color={t.success} />} label="Workout history" onPress={() => router.push('/history')} />
            <MenuRow icon={<Target size={20} color={t.accentSecondary} />} label="FitMate AI" onPress={() => router.push('/fitmate')} />
          </AnimatedCard>
        </SlideUp>
        <View style={{ height: spacing.xxxxxl }} />
      </ScrollView>
    </Screen>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={styles.infoRow}>
      <Text style={[typography.caption, { color: t.textTertiary, width: 110 }]}>{label}</Text>
      <Text style={[typography.caption, { color: t.text, flex: 1 }]}>{value}</Text>
    </View>
  );
}

function LinkButton({ icon, label, url }: { icon: React.ReactNode; label: string; url: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => url && Linking.openURL(url)} style={[styles.linkBtn, { backgroundColor: t.cardElevated }]}>
      {icon}
      <Text style={[typography.captionStrong, { color: t.text }]}>{label}</Text>
      <ExternalLink size={12} color={t.textTertiary} />
    </Pressable>
  );
}

function MenuRow({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuRow, { borderBottomColor: t.borderSubtle, opacity: pressed ? 0.7 : 1 }]}>
      {icon}
      <Text style={[typography.bodyStrong, { color: t.text, flex: 1 }]}>{label}</Text>
      <ChevronRight size={20} color={t.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerContainer: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 80, height: 80, borderRadius: radius.xl, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  avatarImg: { width: '100%', height: '100%', borderRadius: radius.xl },
  editBadge: { position: 'absolute', bottom: -4, right: -4, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  settingsBtn: { width: 44, height: 44, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  linkRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap' },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full },
  statsRow: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, marginBottom: spacing.xl },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
});
