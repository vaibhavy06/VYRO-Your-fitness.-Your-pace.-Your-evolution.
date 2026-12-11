import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput,
  TextInputProps, View, ViewStyle, type StyleProp,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { radius, spacing, typography, useTheme, shadows } from '../theme';
import { useSettingsStore } from '../theme';

export function Screen({ children, style, scroll = true, padded = true }: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scroll?: boolean;
  padded?: boolean;
}) {
  const t = useTheme();
  const content = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.scrollContent, padded && { paddingHorizontal: spacing.lg }, style]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padded && { paddingHorizontal: spacing.lg }, style]}>{children}</View>
  );
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      {content}
    </SafeAreaView>
  );
}

export function Card({ children, style, onPress }: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const t = useTheme();
  const base: ViewStyle = {
    backgroundColor: t.card,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.border,
    padding: spacing.lg,
    ...shadows.sm,
  };
  if (onPress) {
    return (
      <Pressable
        onPress={() => {
          if (useSettingsStore.getState().hapticsEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={({ pressed }) => [base, style, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}

export function Button({ title, onPress, variant = 'primary', icon, disabled, style }: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const bg =
    variant === 'primary' ? t.accent :
    variant === 'secondary' ? t.cardElevated :
    variant === 'danger' ? t.errorSoft : 'transparent';
  const fg =
    variant === 'primary' ? t.onAccent :
    variant === 'secondary' ? t.text :
    variant === 'danger' ? t.error : t.accent;
  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (useSettingsStore.getState().hapticsEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: variant === 'ghost' ? t.border : 'transparent', opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon}
      <Text style={[typography.bodyStrong, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: active ? t.accentSoft : t.card, borderColor: active ? t.accent : t.border, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[typography.caption, { color: active ? t.accent : t.textSecondary }]}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[typography.heading, { color: t.text }]}>{title}</Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text style={[typography.captionStrong, { color: t.accent }]}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

export function StatCard({ label, value, unit, icon }: { label: string; value: string | number; unit?: string; icon?: React.ReactNode }) {
  const t = useTheme();
  return (
    <Card style={styles.statCard}>
      <View style={styles.statTop}>
        <Text style={[typography.label, { color: t.textTertiary }]}>{label}</Text>
        {icon}
      </View>
      <View style={styles.statValueRow}>
        <Text style={[typography.title, { color: t.text }]}>{value}</Text>
        {unit ? <Text style={[typography.caption, { color: t.textSecondary }]}>{unit}</Text> : null}
      </View>
    </Card>
  );
}

export function EmptyState({ icon, title, message, action }: {
  icon?: React.ReactNode;
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
}) {
  const t = useTheme();
  return (
    <View style={styles.empty}>
      {icon}
      <Text style={[typography.heading, { color: t.text, marginTop: spacing.md }]}>{title}</Text>
      {message ? <Text style={[typography.body, { color: t.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>{message}</Text> : null}
      {action ? <Button title={action.label} onPress={action.onPress} style={{ marginTop: spacing.lg }} /> : null}
    </View>
  );
}

export function Field({ label, error, ...props }: { label: string; error?: string } & TextInputProps) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={[typography.caption, { color: t.textSecondary, marginBottom: spacing.xs }]}>{label}</Text>
      <TextInput
        placeholderTextColor={t.textTertiary}
        style={[styles.input, { backgroundColor: t.card, borderColor: error ? t.error : t.border, color: t.text }]}
        {...props}
      />
      {error ? <Text style={[typography.caption, { color: t.error, marginTop: spacing.xs }]}>{error}</Text> : null}
    </View>
  );
}

export function ProgressRing({ progress, size = 120, stroke = 10, children, color }: {
  progress: number; // 0..1
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
  color?: string;
}) {
  const t = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, progress));
  const ringColor = color || t.accent;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.borderSubtle} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={ringColor} strokeWidth={stroke} fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c * clamped} ${c}`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function Loading({ }: {}) {
  const t = useTheme();
  return <ActivityIndicator color={t.accent} style={{ marginTop: spacing.xl }} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scrollContent: { paddingTop: spacing.lg, paddingBottom: spacing.xxxxl },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statCard: { flex: 1, minWidth: '45%' },
  statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  statValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.xxxxl },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
});
