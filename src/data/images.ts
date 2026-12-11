import type { MuscleGroup } from './exercises';
import type { Workout } from './workouts';

// Bundled fitness photography (Unsplash, downloaded locally for offline use)
export const IMAGES = {
  hero1: require('../../assets/images/hero/hero1.jpg'),
  hero2: require('../../assets/images/hero/hero2.jpg'),
  hero3: require('../../assets/images/hero/hero3.jpg'),
  onboarding: require('../../assets/images/onboarding/welcome.jpg'),
  full: require('../../assets/images/workouts/w_full.jpg'),
  chest: require('../../assets/images/workouts/w_chest.jpg'),
  back: require('../../assets/images/workouts/w_back.jpg'),
  arms: require('../../assets/images/workouts/w_arms.jpg'),
  shoulders: require('../../assets/images/workouts/w_shoulders.jpg'),
  legs: require('../../assets/images/workouts/w_legs.jpg'),
  core: require('../../assets/images/workouts/w_core.jpg'),
  cardio: require('../../assets/images/workouts/w_cardio.jpg'),
  mobility: require('../../assets/images/workouts/w_mobility.jpg'),
} as const;

export type ImageKey = keyof typeof IMAGES;

const MUSCLE_IMG: Record<MuscleGroup, ImageKey> = {
  chest: 'chest', back: 'back', arms: 'arms', shoulders: 'shoulders',
  legs: 'legs', core: 'core', cardio: 'cardio', mobility: 'mobility',
};

export function workoutImage(w: Workout): ImageKey {
  return MUSCLE_IMG[w.focus] ?? 'full';
}

export function muscleImage(m: MuscleGroup): ImageKey {
  return MUSCLE_IMG[m] ?? 'full';
}

export const HERO_IMAGES: ImageKey[] = ['hero1', 'hero2', 'hero3'];
