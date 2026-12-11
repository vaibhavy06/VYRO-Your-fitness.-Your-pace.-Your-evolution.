export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export interface Palette {
  bg: string;
  bgSecondary: string;
  card: string;
  cardElevated: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentSecondary: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  success: string;
  warning: string;
  error: string;
  onAccent: string;
  overlay: string;
  tabBar: string;
}

export const darkPalette: Palette = {
  bg: '#08090C',
  bgSecondary: '#15171C',
  card: '#15171C',
  cardElevated: '#202229',
  border: '#2E323D',
  accent: '#C6F36A',
  accentSoft: 'rgba(198, 243, 106, 0.12)',
  accentSecondary: '#8B9CFF',
  text: '#FFFFFF',
  textSecondary: '#A3A6AF',
  textTertiary: '#6B6E78',
  success: '#7DDB9B',
  warning: '#FFC76B',
  error: '#FF7474',
  onAccent: '#101114',
  overlay: 'rgba(0,0,0,0.6)',
  tabBar: '#15171C',
};

export const lightPalette: Palette = {
  bg: '#F5F5F7',
  bgSecondary: '#FFFFFF',
  card: '#FFFFFF',
  cardElevated: '#EBEBEF',
  border: '#E2E4E9',
  accent: '#5E9E10',
  accentSoft: 'rgba(94, 158, 16, 0.12)',
  accentSecondary: '#4F46E5',
  text: '#141519',
  textSecondary: '#55585F',
  textTertiary: '#8A8D94',
  success: '#1E9E5A',
  warning: '#C98A12',
  error: '#D64545',
  onAccent: '#FFFFFF',
  overlay: 'rgba(20,21,25,0.5)',
  tabBar: '#FFFFFF',
};
