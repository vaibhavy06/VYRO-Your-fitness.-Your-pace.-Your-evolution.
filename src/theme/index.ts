import { useColorScheme } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkPalette, lightPalette, type Palette, type ThemeMode, type ResolvedTheme } from './palette';
export type { Palette, ThemeMode, ResolvedTheme };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, xxxxl: 40, xxxxxl: 48 } as const;
export const radius = { xs: 6, sm: 10, md: 14, lg: 18, xl: 24, xxl: 32, full: 999 } as const;

export const typography = {
  displayLarge: { fontSize: 34, fontWeight: '700' as const, letterSpacing: -0.5, lineHeight: 42 },
  display: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.4, lineHeight: 36 },
  titleLarge: { fontSize: 24, fontWeight: '700' as const, letterSpacing: -0.3, lineHeight: 32 },
  title: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.2, lineHeight: 28 },
  heading: { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.1, lineHeight: 24 },
  bodyLarge: { fontSize: 17, fontWeight: '400' as const, lineHeight: 24 },
  body: { fontSize: 15, fontWeight: '400' as const, lineHeight: 22 },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const, lineHeight: 22 },
  subhead: { fontSize: 13, fontWeight: '500' as const, lineHeight: 18 },
  caption: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  captionStrong: { fontSize: 12, fontWeight: '600' as const, lineHeight: 16 },
  label: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.5, textTransform: 'uppercase' as const, lineHeight: 14 },
  footnote: { fontSize: 10, fontWeight: '400' as const, lineHeight: 14 },
};

export const shadows = {
  sm: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  md: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 4, elevation: 4 },
  lg: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 8 },
  xl: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 12 },
  glow: { shadowColor: '#32D74B', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 0 },
};

export const gradients = {
  primary: ['#32D74B', '#30D158'],
  secondary: ['#0A84FF', '#5E5CE6'],
  accent: ['#FFD60A', '#FF9F0A'],
  dark: ['#1C1C1E', '#0D0D0F'],
  card: ['#1C1C1E', '#141416'],
};

interface SettingsState {
  theme: ThemeMode;
  units: 'metric' | 'imperial';
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  restSeconds: number;
  workoutReminderEnabled: boolean;
  activityReminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  healthKitEnabled: boolean;
  onboardingCompleted: boolean;
  setTheme: (t: ThemeMode) => void;
  update: (patch: Partial<Omit<SettingsState, 'setTheme' | 'update'>>) => void;
  completeOnboarding: () => void;
  resetSettings: () => void;
}

const defaults = {
  theme: 'system' as ThemeMode,
  units: 'metric' as const,
  soundEnabled: true,
  hapticsEnabled: true,
  restSeconds: 45,
  workoutReminderEnabled: false,
  activityReminderEnabled: false,
  reminderHour: 18,
  reminderMinute: 0,
  healthKitEnabled: false,
  onboardingCompleted: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...defaults,
      setTheme: (theme) => set({ theme }),
      update: (patch) => set(patch),
      completeOnboarding: () => set({ onboardingCompleted: true }),
      resetSettings: () => set(defaults),
    }),
    {
      name: 'vyro-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        theme: s.theme,
        units: s.units,
        soundEnabled: s.soundEnabled,
        hapticsEnabled: s.hapticsEnabled,
        restSeconds: s.restSeconds,
        workoutReminderEnabled: s.workoutReminderEnabled,
        activityReminderEnabled: s.activityReminderEnabled,
        reminderHour: s.reminderHour,
        reminderMinute: s.reminderMinute,
        healthKitEnabled: s.healthKitEnabled,
        onboardingCompleted: s.onboardingCompleted,
      }),
    },
  ),
);

export function useTheme(): Palette & { mode: 'dark' | 'light' } {
  const theme = useSettingsStore((s) => s.theme);
  const system = useColorScheme();
  const mode: 'dark' | 'light' = theme === 'system' ? (system === 'light' ? 'light' : 'dark') : theme;
  return { ...(mode === 'dark' ? darkPalette : lightPalette), mode };
}
