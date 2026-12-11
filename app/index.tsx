import { Redirect } from 'expo-router';
import { useSettingsStore } from '../src/theme';

export default function Index() {
  const done = useSettingsStore((s) => s.onboardingCompleted);
  return <Redirect href={done ? '/(tabs)' : '/(onboarding)'} />;
}
