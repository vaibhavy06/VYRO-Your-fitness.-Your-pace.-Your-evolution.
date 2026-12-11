import React from 'react';
import {
  Activity, ArrowDownToLine, ArrowDownUp, ArrowUp, ArrowUpDown, ArrowUpFromLine,
  ArrowUpNarrowWide, Bird, ChevronsUp, CircleDot, Dumbbell, Flame, Footprints,
  Minus, MoveDiagonal, MoveHorizontal, MoveVertical, PersonStanding, RefreshCw,
  Rocket, RotateCw, Rows3, Triangle, Waves, Zap, type LucideIcon,
} from 'lucide-react-native';

const ICONS: Record<string, LucideIcon> = {
  'person-standing': PersonStanding,
  'dumbbell': Dumbbell,
  'arrow-up-from-line': ArrowUpFromLine,
  'bird': Bird,
  'triangle': Triangle,
  'arrow-up-narrow-wide': ArrowUpNarrowWide,
  'arrow-down-to-line': ArrowDownToLine,
  'rows-3': Rows3,
  'move-diagonal': MoveDiagonal,
  'arrow-up': ArrowUp,
  'move-horizontal': MoveHorizontal,
  'footprints': Footprints,
  'chevrons-up': ChevronsUp,
  'minus': Minus,
  'circle-dot': CircleDot,
  'arrow-up-down': ArrowUpDown,
  'refresh-cw': RefreshCw,
  'activity': Activity,
  'zap': Zap,
  'flame': Flame,
  'rocket': Rocket,
  'waves': Waves,
  'rotate-cw': RotateCw,
  'move-vertical': MoveVertical,
  'arrow-down-up': ArrowDownUp,
};

export function ExerciseIcon({ name, size = 22, color }: { name: string; size?: number; color: string }) {
  const Icon = ICONS[name] ?? Dumbbell;
  return <Icon size={size} color={color} strokeWidth={1.8} />;
}
