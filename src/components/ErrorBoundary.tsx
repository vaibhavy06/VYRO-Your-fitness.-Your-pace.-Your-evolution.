import React, { Component, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography, useTheme } from '../theme';

interface Props { children: ReactNode }
interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    // Safe error logging — no sensitive data
    console.error('[VAIBHAV FIT] Render error:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return <Fallback onRetry={() => this.setState({ hasError: false, error: null })} />;
    }
    return this.props.children;
  }
}

function Fallback({ onRetry }: { onRetry: () => void }) {
  const t = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: t.bg }]}>
      <Text style={[typography.title, { color: t.text }]}>Something went wrong</Text>
      <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.sm, textAlign: 'center' }]}>
        The app hit an unexpected error. Your data is safe — try again.
      </Text>
      <Pressable onPress={onRetry} style={[styles.btn, { backgroundColor: t.accent }]}>
        <Text style={[typography.bodyStrong, { color: t.onAccent }]}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  btn: { marginTop: spacing.xl, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md },
});
