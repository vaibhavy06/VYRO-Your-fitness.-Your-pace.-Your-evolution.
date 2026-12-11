export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export interface Palette {
  bg: string;
  bgSecondary: string;
  bgTertiary: string;
  card: string;
  cardElevated: string;
  border: string;
  borderSubtle: string;
  accent: string;
  accentSoft: string;
  accentSecondary: string;
  accentMuted: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  textInverted: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  onAccent: string;
  overlay: string;
  overlayLight: string;
  tabBar: string;
  gradientStart: string;
  gradientEnd: string;
}

export const darkPalette: Palette = {
  bg: '#000000',
  bgSecondary: '#0D0D0F',
  bgTertiary: '#161618',
  card: '#141416',
  cardElevated: '#1C1C1E',
  border: '#2C2C2E',
  borderSubtle: '#38383A',
  accent: '#32D74B',
  accentSoft: 'rgba(50, 215, 75, 0.15)',
  accentSecondary: '#0A84FF',
  accentMuted: 'rgba(50, 215, 75, 0.08)',
  text: '#FFFFFF',
  textSecondary: '#98989D',
  textTertiary: '#636366',
  textInverted: '#000000',
  success: '#32D74B',
  successSoft: 'rgba(50, 215, 75, 0.12)',
  warning: '#FFD60A',
  warningSoft: 'rgba(255, 214, 10, 0.12)',
  error: '#FF453A',
  errorSoft: 'rgba(255, 69, 58, 0.12)',
  onAccent: '#000000',
  overlay: 'rgba(0, 0, 0, 0.7)',
  overlayLight: 'rgba(0, 0, 0, 0.4)',
  tabBar: '#0D0D0F',
  gradientStart: '#1C1C1E',
  gradientEnd: '#0D0D0F',
};

export const lightPalette: Palette = {
  bg: '#F2F2F7',
  bgSecondary: '#FFFFFF',
  bgTertiary: '#F9F9F9',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  border: '#E5E5EA',
  borderSubtle: '#EBEBF0',
  accent: '#34C759',
  accentSoft: 'rgba(52, 199, 89, 0.15)',
  accentSecondary: '#007AFF',
  accentMuted: 'rgba(52, 199, 89, 0.08)',
  text: '#000000',
  textSecondary: '#8E8E93',
  textTertiary: '#C7C7CC',
  textInverted: '#FFFFFF',
  success: '#34C759',
  successSoft: 'rgba(52, 199, 89, 0.12)',
  warning: '#FF9500',
  warningSoft: 'rgba(255, 149, 0, 0.12)',
  error: '#FF3B30',
  errorSoft: 'rgba(255, 59, 48, 0.12)',
  onAccent: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.3)',
  tabBar: '#FFFFFF',
  gradientStart: '#FFFFFF',
  gradientEnd: '#F2F2F7',
};
