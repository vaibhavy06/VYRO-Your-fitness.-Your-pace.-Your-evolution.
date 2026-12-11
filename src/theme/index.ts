import { useColorScheme } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkPalette, lightPalette, type Palette, type ThemeMode, type ResolvedTheme } from './palette';
export type { Palette, ThemeMode, ResolvedTheme };

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 8, md: 14, lg: 20, xl: 28, full: 999 } as const;

export const typography = {
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, fontWeight: '600' as const },
  caption: { fontSize: 13, fontWeight: '500' as const },
  label: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.6, textTransform: 'uppercase' as const },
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
      name: 'vaibhavfit-settings',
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
