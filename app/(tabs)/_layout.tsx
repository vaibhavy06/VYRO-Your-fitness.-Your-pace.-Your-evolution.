import React from 'react';
import { Tabs } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Home, Dumbbell, Activity, TrendingUp, User } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { spacing, typography, useTheme, useSettingsStore } from '../../src/theme';

const TABS = [
  { name: 'index', label: 'Home', Icon: Home },
  { name: 'workouts', label: 'Workouts', Icon: Dumbbell },
  { name: 'activity', label: 'Activity', Icon: Activity },
  { name: 'progress', label: 'Progress', Icon: TrendingUp },
  { name: 'profile', label: 'Profile', Icon: User },
] as const;

function TabItem({ label, Icon, focused, onPress }: {
  label: string; Icon: React.ElementType; focused: boolean; onPress: () => void;
}) {
  const t = useTheme();
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(focused ? 1 : 0.85, { duration: 180 }) }],
    opacity: withTiming(focused ? 1 : 0.55, { duration: 180 }),
  }));
  return (
    <Pressable onPress={onPress} style={styles.tab} accessibilityRole="button" accessibilityState={{ selected: focused }}>
      <Animated.View style={animStyle}>
        <Icon size={22} color={focused ? t.accent : t.textTertiary} strokeWidth={focused ? 2.2 : 1.8} />
      </Animated.View>
      <Text style={[typography.label, { color: focused ? t.accent : t.textTertiary, fontSize: 10 }]} numberOfLines={1}>{label}</Text>
      <View style={[styles.dot, { backgroundColor: focused ? t.accent : 'transparent' }]} />
    </Pressable>
  );
}

interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  emitter: { emit: (opts: { type: string; target?: string; canPreventDefault?: boolean }) => { defaultPrevented: boolean } };
  navigateToTab: (routeKey: string) => void;
  insets: { top: number; right: number; bottom: number; left: number };
}

function CustomTabBar({ state, emitter, navigateToTab, insets }: TabBarProps) {
  const t = useTheme();
  const haptics = useSettingsStore((s) => s.hapticsEnabled);

  return (
    <View style={[styles.bar, { backgroundColor: t.tabBar, borderTopColor: t.border, paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((tab) => {
        const idx = state.routes.findIndex((r) => r.name === tab.name);
        if (idx === -1) return null;
        const route = state.routes[idx];
        const focused = state.index === idx;
        return (
          <TabItem
            key={tab.name}
            label={tab.label}
            Icon={tab.Icon}
            focused={focused}
            onPress={() => {
              if (haptics) Haptics.selectionAsync();
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
          />
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props: TabBarProps) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="workouts" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.xs, gap: 2 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 1 },
});
