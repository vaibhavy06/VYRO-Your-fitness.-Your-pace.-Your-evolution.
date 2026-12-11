import React, { useMemo, useRef, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Bot, ChevronLeft, Send, User } from 'lucide-react-native';
import { radius, spacing, typography, useTheme } from '../src/theme';
import { useProfileStore } from '../src/store/profile';
import { EXERCISES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../src/data/exercises';
import { WORKOUTS } from '../src/data/workouts';
import { getSessions, getActivityRange } from '../src/db/repositories';
import { lastNDays } from '../src/utils/stats';
import { useEffect } from 'react';

interface Msg { role: 'user' | 'bot'; text: string }

const SUGGESTIONS = [
  'Recommend a workout',
  'Explain pull-ups',
  'How am I doing this week?',
  'Recovery tips',
];

export default function FitMateScreen() {
  const t = useTheme();
  const router = useRouter();
  const profile = useProfileStore();
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'bot', text: `Hey${profile.name ? ` ${profile.name.split(' ')[0]}` : ''}! I'm FitMate — your fitness assistant. Ask me about exercises, workouts, schedules, or your progress.\n\nNote: I give general fitness guidance, not medical advice.` },
  ]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<FlatList>(null);

  const send = async (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    setThinking(true);
    const reply = await respond(q);
    setMessages((m) => [...m, { role: 'bot', text: reply }]);
    setThinking(false);
  };

  const respond = async (qRaw: string): Promise<string> => {
    const q = qRaw.toLowerCase();

    // exercise lookup
    const ex = EXERCISES.find((e) => q.includes(e.name.toLowerCase()) || e.id === q.replace(/\s/g, '_'));
    if (ex) {
      return `**${ex.name}**\n\nTargets: ${MUSCLE_LABELS[ex.muscle]}${ex.secondary.length ? ` (+ ${ex.secondary.map((m) => MUSCLE_LABELS[m]).join(', ')})` : ''}\nEquipment: ${ex.equipment.map((e) => EQUIPMENT_LABELS[e]).join(', ')}\nDifficulty: ${ex.difficulty}\n\nHow to:\n${ex.instructions.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nBreathing: ${ex.breathing}\n\nCommon mistakes: ${ex.mistakes.join('; ')}.\n\nSafety: ${ex.safety.join(' ')}`;
    }

    // workout recommendation
    if (q.includes('workout') || q.includes('recommend') || q.includes('suggest') || q.includes('plan')) {
      const eq = profile.equipment ?? ['none'];
      const matches = WORKOUTS.filter((w) => w.equipment.every((e) => eq.includes(e)));
      const level = profile.experience ?? 'beginner';
      const suitable = matches.filter((w) => w.difficulty === level || w.difficulty === 'beginner');
      const list = (suitable.length ? suitable : matches).slice(0, 3);
      const where = profile.location === 'home' ? 'at home' : profile.location === 'gym' ? 'at the gym' : 'anywhere';
      return `Based on your profile (${level}, ${where}, ~${profile.workoutMinutes} min sessions), here are good options:\n\n${list.map((w) => `• **${w.name}** — ${w.estimatedMinutes} min, ${w.difficulty}, ${w.exercises.length} exercises`).join('\n')}\n\nOpen the Workouts tab and tap any of these to start. Remember: consistency beats intensity — pick one and repeat it.`;
    }

    // stats
    if (q.includes('how am i') || q.includes('progress') || q.includes('doing') || q.includes('stats') || q.includes('week')) {
      const days = lastNDays(7);
      const act = await getActivityRange(days[0], days[6]);
      const sess = await getSessions(200);
      const weekSessions = sess.filter((s) => s.completed && Date.now() - s.started_at <= 7 * 86400000);
      const minutes = weekSessions.reduce((a, s) => a + Math.round(s.duration_sec / 60), 0);
      const steps = act.reduce((a, x) => a + x.steps, 0);
      const goal = profile.workoutGoalPerWeek;
      return `Here's your last 7 days:\n\n• Workouts completed: **${weekSessions.length}** (goal: ${goal}/week)\n• Total training time: **${minutes} min**\n• Steps logged: **${steps.toLocaleString()}**\n\n${weekSessions.length >= goal ? "You're hitting your weekly target — excellent consistency." : `You're at ${weekSessions.length}/${goal} workouts this week. One more session keeps you on track.`}\n\nTip: shorter, consistent sessions beat occasional long ones.`;
    }

    // recovery / mobility
    if (q.includes('recover') || q.includes('mobility') || q.includes('stretch') || q.includes('sore') || q.includes('rest')) {
      const rec = WORKOUTS.filter((w) => w.focus === 'mobility');
      return `Recovery matters as much as training. Here's what I'd suggest:\n\n• **Mobility flow**: ${rec.map((w) => w.name).join(', ')} — 15-25 min of stretching\n• Sleep 7-9 hours; it's when adaptation happens\n• Hydrate and eat enough protein\n• If you're very sore, light movement beats complete rest\n\nNever train through sharp pain. General guidance only — see a professional for injuries.`;
    }

    // streak / consistency
    if (q.includes('streak') || q.includes('consisten') || q.includes('habit')) {
      const sess = await getSessions(365);
      const dates = new Set(sess.filter((s) => s.completed).map((s) => new Date(s.started_at).toISOString().slice(0, 10)));
      return `You've completed **${dates.size}** workout days in the past year.\n\nConsistency tips:\n• Anchor workouts to an existing habit (e.g., right after morning chai/coffee)\n• Keep a "minimum viable workout" ready for low-motivation days — even 10 minutes counts\n• Your streak is motivation, not a scoreboard — missing a day is data, not failure`;
    }

    // greeting
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return `Hey! What can I help you with — a workout recommendation, exercise breakdown, or your progress?`;
    }

    // thanks
    if (q.includes('thank')) {
      return `Anytime! I'm here whenever you need a workout idea or a progress check.`;
    }

    // fallback
    return `I can help with:\n• Exercise explanations (try "explain squats" or "what is a burpee")\n• Workout recommendations based on your equipment and level\n• Your weekly stats and consistency\n• Recovery and mobility advice\n\nWhat would you like to know?`;
  };

  return (
    <KeyboardAvoidingView style={[styles.root, { backgroundColor: t.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={24} color={t.text} />
        </Pressable>
        <View style={[styles.botBadge, { backgroundColor: t.accentSoft }]}>
          <Bot size={20} color={t.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.heading, { color: t.text }]}>FitMate AI</Text>
          <Text style={[typography.caption, { color: t.textSecondary }]}>General fitness guidance · not medical advice</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.sm }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View style={[styles.msgRow, item.role === 'user' ? styles.msgUser : styles.msgBot]}>
            <View style={[styles.msgBubble, {
              backgroundColor: item.role === 'user' ? t.accent : t.card,
              borderColor: item.role === 'user' ? t.accent : t.border,
            }]}>
              {item.role === 'bot' && <Bot size={16} color={t.accent} style={{ marginRight: 8, marginTop: 2 }} />}
              <Text style={[typography.body, { color: item.role === 'user' ? t.onAccent : t.text, flex: 1 }]}>{item.text}</Text>
              {item.role === 'user' && <User size={16} color={t.onAccent} style={{ marginLeft: 8, marginTop: 2 }} />}
            </View>
          </View>
        )}
        ListFooterComponent={() =>
          thinking ? (
            <View style={styles.msgRow}>
              <View style={[styles.msgBubble, { backgroundColor: t.card, borderColor: t.border }]}>
                <Text style={[typography.body, { color: t.textSecondary }]}>Thinking…</Text>
              </View>
            </View>
          ) : null
        }
      />

      {/* suggestions */}
      <View style={styles.suggestions}>
        {SUGGESTIONS.map((s) => (
          <Pressable key={s} onPress={() => send(s)} style={[styles.sugChip, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[typography.caption, { color: t.textSecondary }]}>{s}</Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.inputBar, { borderTopColor: t.border, backgroundColor: t.bg }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask FitMate…"
          placeholderTextColor={t.textTertiary}
          style={[styles.input, { backgroundColor: t.card, borderColor: t.border, color: t.text }]}
          onSubmitEditing={() => send(input)}
          returnKeyType="send"
        />
        <Pressable onPress={() => send(input)} style={[styles.sendBtn, { backgroundColor: t.accent }]}>
          <Send size={18} color={t.onAccent} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(128,128,128,0.2)' },
  botBadge: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  msgRow: { marginBottom: spacing.sm },
  msgUser: { alignItems: 'flex-end' },
  msgBot: { alignItems: 'flex-start' },
  msgBubble: { flexDirection: 'row', alignItems: 'flex-start', maxWidth: '85%', padding: spacing.md, borderRadius: radius.lg, borderWidth: 1 },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  sugChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1 },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, borderWidth: 1, borderRadius: radius.full, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontSize: 15 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
