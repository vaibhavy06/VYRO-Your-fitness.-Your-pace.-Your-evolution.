import React, { useEffect, useRef } from 'react';
import {
  Pressable, StyleSheet, Text, View, ViewStyle, type StyleProp,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { spacing, radius, typography, useTheme, shadows } from '../theme';
import * as Haptics from 'expo-haptics';

// Animated Card with premium glassmorphism effect
export function AnimatedCard({
  children,
  style,
  onPress,
  delay = 0,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  delay?: number;
}) {
  const t = useTheme();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.95);
  const pressed = useSharedValue(false);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 600 }));
    scale.value = withDelay(delay, withSpring(1, { damping: 15, stiffness: 100 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressed.value ? 0.97 : 1 }],
  }));

  const content = (
    <Animated.View style={[styles.cardBase, { backgroundColor: t.card, borderColor: t.border }, animatedStyle, style]}>
      {children}
    </Animated.View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={() => {
          if (Haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        onPressIn={() => { pressed.value = true; }}
        onPressOut={() => { pressed.value = false; }}
      >
        <Animated.View style={pressStyle}>
          {content}
        </Animated.View>
      </Pressable>
    );
  }

  return content;
}

// Premium hero card with image and gradient overlay
export function HeroCard({
  image,
  title,
  subtitle,
  badge,
  onPress,
  style,
}: {
  image: any;
  title: string;
  subtitle?: string;
  badge?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => { scale.value = withSpring(0.97); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      style={({ pressed }) => [styles.heroCard, style, pressed && { opacity: 0.9 }]}
    >
      <Animated.View style={animatedStyle}>
        <Image source={image} style={styles.heroImage} contentFit="cover" />
        <LinearGradient
          colors={[t.overlayLight, t.overlay]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.heroOverlay}
        />
        <View style={styles.heroContent}>
          {badge && (
            <View style={[styles.badge, { backgroundColor: t.accent }]}>
              <Text style={[typography.label, { color: t.onAccent }]}>{badge}</Text>
            </View>
          )}
          <Text style={[typography.title, { color: t.text }]}>{title}</Text>
          {subtitle && (
            <Text style={[typography.body, { color: t.textSecondary, marginTop: spacing.xs }]}>{subtitle}</Text>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}

// Staggered animated container for list items
export function StaggeredContainer({ children, staggerDelay = 50 }: {
  children: React.ReactNode;
  staggerDelay?: number;
}) {
  const childrenArray = React.Children.toArray(children);

  return (
    <View>
      {childrenArray.map((child, index) => (
        <AnimatedCard key={index} delay={index * staggerDelay}>
          {child}
        </AnimatedCard>
      ))}
    </View>
  );
}

// Animated button with shine effect
export function AnimatedButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'accent';
  icon?: React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  const scale = useSharedValue(1);
  const shine = useSharedValue(-1);

  const bg =
    variant === 'primary' ? t.accent :
    variant === 'secondary' ? t.cardElevated :
    t.accentSecondary;

  const fg = variant === 'primary' || variant === 'accent' ? t.onAccent : t.text;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const shineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(shine.value, { duration: 0 }) }],
  }));

  const handlePress = () => {
    if (disabled) return;
    shine.value = 300;
    shine.value = withDelay(100, withTiming(-1, { duration: 800 }));
    if (Haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={() => { scale.value = withSpring(0.95); }}
      onPressOut={() => { scale.value = withSpring(1); }}
      disabled={disabled}
      style={[{ opacity: disabled ? 0.5 : 1 }]}
    >
      <Animated.View style={[styles.button, { backgroundColor: bg }, animatedStyle, style]}>
        <Animated.View style={[styles.shine, shineStyle]} />
        <View style={styles.buttonContent}>
          {icon}
          <Text style={[typography.bodyStrong, { color: fg }]}>{title}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

// Animated stat card with counting animation
export function AnimatedStatCard({
  label,
  value,
  unit,
  icon,
  color,
  delay = 0,
}: {
  label: string;
  value: number;
  unit?: string;
  icon?: React.ReactNode;
  color?: string;
  delay?: number;
}) {
  const t = useTheme();
  const animatedValue = useSharedValue(0);
  const opacity = useSharedValue(0);
  const accentColor = color || t.accent;

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 500 }));
    animatedValue.value = withDelay(delay, withSpring(value, { damping: 12, stiffness: 80 }));
  }, [value, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(1, { damping: 15 }) }],
  }));

  return (
    <AnimatedCard style={styles.statCard} delay={delay}>
      <View style={styles.statTop}>
        <Text style={[typography.label, { color: t.textTertiary }]}>{label}</Text>
        {icon}
      </View>
      <Animated.Text style={[typography.titleLarge, { color: t.text }, textStyle]}>
        {Math.round(animatedValue.value).toLocaleString()}
      </Animated.Text>
      {unit && <Text style={[typography.caption, { color: t.textSecondary }]}>{unit}</Text>}
    </AnimatedCard>
  );
}

// Fade in animation component
export function FadeIn({ children, delay = 0, duration = 500 }: {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
}) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration }));
    translateY.value = withDelay(delay, withTiming(0, { duration }));
  }, [delay, duration]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

// Slide up animation
export function SlideUp({ children, delay = 0 }: {
  children: React.ReactNode;
  delay?: number;
}) {
  const translateY = useSharedValue(30);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withDelay(delay, withSpring(0, { damping: 15, stiffness: 100 }));
    opacity.value = withDelay(delay, withTiming(1, { duration: 400 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

// Scale in animation
export function ScaleIn({ children, delay = 0 }: {
  children: React.ReactNode;
  delay?: number;
}) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 80 }));
    opacity.value = withDelay(delay, withTiming(1, { duration: 300 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  cardBase: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg,
    ...shadows.sm,
  },
  heroCard: {
    height: 200,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...shadows.lg,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  heroContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.xl,
    justifyContent: 'flex-end',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  shine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 100,
    backgroundColor: 'rgba(255,255,255,0.3)',
    transform: [{ skewX: '-20deg' }],
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
  },
  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
});
