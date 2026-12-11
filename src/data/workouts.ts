import type { Difficulty, MuscleGroup } from './exercises';

export interface WorkoutExercise {
  exerciseId: string;
  sets: number;
  reps?: number; // for kind=reps
  durationSec?: number; // for kind=timed (per set)
  restSec: number;
}

export interface Workout {
  id: string;
  name: string;
  description: string;
  focus: MuscleGroup;
  difficulty: Difficulty;
  estimatedMinutes: number;
  caloriesMin: number;
  caloriesMax: number;
  equipment: string[]; // equipment ids required (subset ok)
  exercises: WorkoutExercise[];
  tags: string[];
}

export const WORKOUTS: Workout[] = [
  {
    id: 'w_full_body_beginner', name: 'Full Body Fundamentals',
    description: 'A balanced beginner circuit hitting every major muscle group with bodyweight moves.',
    focus: 'legs', difficulty: 'beginner', estimatedMinutes: 20, caloriesMin: 120, caloriesMax: 180,
    equipment: ['none'], tags: ['full body', 'beginner', 'bodyweight'],
    exercises: [
      { exerciseId: 'jumping_jacks', sets: 1, durationSec: 45, restSec: 20 },
      { exerciseId: 'squat', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'incline_pushup', sets: 3, reps: 10, restSec: 45 },
      { exerciseId: 'db_row', sets: 3, reps: 10, restSec: 45 },
      { exerciseId: 'plank', sets: 3, durationSec: 30, restSec: 30 },
    ],
  },
  {
    id: 'w_chest_dumbbell', name: 'Chest Builder',
    description: 'Dumbbell-focused chest and tricep session for the gym.',
    focus: 'chest', difficulty: 'intermediate', estimatedMinutes: 30, caloriesMin: 180, caloriesMax: 260,
    equipment: ['dumbbell', 'bench'], tags: ['chest', 'dumbbell', 'gym'],
    exercises: [
      { exerciseId: 'db_press', sets: 4, reps: 10, restSec: 60 },
      { exerciseId: 'chest_fly', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'incline_pushup', sets: 3, reps: 12, restSec: 40 },
      { exerciseId: 'tricep_ext', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'tricep_dip', sets: 3, reps: 10, restSec: 45 },
    ],
  },
  {
    id: 'w_back_strength', name: 'Back & Pull Strength',
    description: 'Pull-focused session for a stronger, healthier back.',
    focus: 'back', difficulty: 'intermediate', estimatedMinutes: 30, caloriesMin: 160, caloriesMax: 240,
    equipment: ['pullup_bar', 'dumbbell', 'bench'], tags: ['back', 'pull', 'gym'],
    exercises: [
      { exerciseId: 'pullup', sets: 4, reps: 8, restSec: 90 },
      { exerciseId: 'seated_row', sets: 4, reps: 10, restSec: 60 },
      { exerciseId: 'lat_pulldown', sets: 3, reps: 12, restSec: 60 },
      { exerciseId: 'db_row', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'hamstring_stretch', sets: 1, durationSec: 40, restSec: 10 },
    ],
  },
  {
    id: 'w_arms_dumbbell', name: 'Arms Pump',
    description: 'Classic dumbbell arm circuit for biceps and triceps.',
    focus: 'arms', difficulty: 'beginner', estimatedMinutes: 20, caloriesMin: 100, caloriesMax: 160,
    equipment: ['dumbbell'], tags: ['arms', 'dumbbell', 'gym'],
    exercises: [
      { exerciseId: 'bicep_curl', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'hammer_curl', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'tricep_ext', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'tricep_dip', sets: 3, reps: 10, restSec: 45 },
      { exerciseId: 'lateral_raise', sets: 3, reps: 15, restSec: 30 },
    ],
  },
  {
    id: 'w_shoulders', name: 'Shoulder Definition',
    description: 'All three heads of the delts with presses and raises.',
    focus: 'shoulders', difficulty: 'intermediate', estimatedMinutes: 25, caloriesMin: 140, caloriesMax: 200,
    equipment: ['dumbbell'], tags: ['shoulders', 'dumbbell'],
    exercises: [
      { exerciseId: 'shoulder_press', sets: 4, reps: 10, restSec: 60 },
      { exerciseId: 'lateral_raise', sets: 4, reps: 15, restSec: 45 },
      { exerciseId: 'front_raise', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'shoulder_dislocate', sets: 2, durationSec: 40, restSec: 15 },
    ],
  },
  {
    id: 'w_legs_bodyweight', name: 'Leg Day — Bodyweight',
    description: 'No equipment needed. Quads, glutes and calves at home.',
    focus: 'legs', difficulty: 'beginner', estimatedMinutes: 25, caloriesMin: 150, caloriesMax: 220,
    equipment: ['none', 'mat'], tags: ['legs', 'bodyweight', 'home'],
    exercises: [
      { exerciseId: 'squat', sets: 4, reps: 15, restSec: 60 },
      { exerciseId: 'lunge', sets: 3, reps: 12, restSec: 60 },
      { exerciseId: 'glute_bridge', sets: 3, reps: 15, restSec: 45 },
      { exerciseId: 'calf_raise', sets: 4, reps: 20, restSec: 30 },
      { exerciseId: 'hamstring_stretch', sets: 1, durationSec: 45, restSec: 10 },
    ],
  },
  {
    id: 'w_legs_gym', name: 'Leg Day — Gym',
    description: 'Machine-assisted leg session for serious lower-body strength.',
    focus: 'legs', difficulty: 'advanced', estimatedMinutes: 35, caloriesMin: 220, caloriesMax: 320,
    equipment: ['bench', 'barbell', 'dumbbell'], tags: ['legs', 'gym', 'strength'],
    exercises: [
      { exerciseId: 'leg_press', sets: 4, reps: 12, restSec: 90 },
      { exerciseId: 'squat', sets: 4, reps: 10, restSec: 90 },
      { exerciseId: 'lunge', sets: 3, reps: 12, restSec: 60 },
      { exerciseId: 'calf_raise', sets: 4, reps: 15, restSec: 45 },
      { exerciseId: 'hamstring_stretch', sets: 1, durationSec: 45, restSec: 10 },
    ],
  },
  {
    id: 'w_core_abs', name: 'Core Crusher',
    description: 'Abs circuit combining static holds and dynamic movements.',
    focus: 'core', difficulty: 'beginner', estimatedMinutes: 15, caloriesMin: 80, caloriesMax: 130,
    equipment: ['mat'], tags: ['core', 'abs', 'home'],
    exercises: [
      { exerciseId: 'plank', sets: 3, durationSec: 40, restSec: 30 },
      { exerciseId: 'crunch', sets: 3, reps: 15, restSec: 30 },
      { exerciseId: 'leg_raise', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'bicycle_crunch', sets: 3, reps: 20, restSec: 30 },
      { exerciseId: 'cat_cow', sets: 1, durationSec: 40, restSec: 10 },
    ],
  },
  {
    id: 'w_cardio_burn', name: 'Cardio Burn',
    description: 'High-intensity bodyweight cardio to spike your heart rate.',
    focus: 'cardio', difficulty: 'intermediate', estimatedMinutes: 20, caloriesMin: 200, caloriesMax: 300,
    equipment: ['none', 'mat'], tags: ['cardio', 'hiit', 'bodyweight'],
    exercises: [
      { exerciseId: 'jumping_jacks', sets: 3, durationSec: 40, restSec: 20 },
      { exerciseId: 'high_knees', sets: 3, durationSec: 40, restSec: 20 },
      { exerciseId: 'mountain_climbers', sets: 3, durationSec: 40, restSec: 20 },
      { exerciseId: 'burpees', sets: 3, reps: 8, restSec: 60 },
      { exerciseId: 'plank', sets: 2, durationSec: 30, restSec: 20 },
    ],
  },
  {
    id: 'w_mobility_flow', name: 'Mobility & Recovery Flow',
    description: 'Gentle stretching and mobility work for recovery days.',
    focus: 'mobility', difficulty: 'beginner', estimatedMinutes: 15, caloriesMin: 50, caloriesMax: 90,
    equipment: ['mat'], tags: ['mobility', 'stretching', 'recovery'],
    exercises: [
      { exerciseId: 'cat_cow', sets: 2, durationSec: 45, restSec: 10 },
      { exerciseId: 'hip_opener', sets: 2, durationSec: 45, restSec: 10 },
      { exerciseId: 'shoulder_dislocate', sets: 2, durationSec: 40, restSec: 10 },
      { exerciseId: 'hamstring_stretch', sets: 2, durationSec: 45, restSec: 10 },
    ],
  },
  {
    id: 'w_push_pull', name: 'Push & Pull',
    description: 'Balanced upper-body session — pushing and pulling movements.',
    focus: 'chest', difficulty: 'intermediate', estimatedMinutes: 30, caloriesMin: 170, caloriesMax: 250,
    equipment: ['dumbbell', 'bench'], tags: ['upper body', 'dumbbell'],
    exercises: [
      { exerciseId: 'db_press', sets: 4, reps: 10, restSec: 60 },
      { exerciseId: 'db_row', sets: 4, reps: 10, restSec: 60 },
      { exerciseId: 'incline_pushup', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'hammer_curl', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'lateral_raise', sets: 3, reps: 15, restSec: 45 },
    ],
  },
  {
    id: 'w_advanced_full', name: 'Advanced Full Body',
    description: 'Challenging full-body circuit for experienced lifters.',
    focus: 'legs', difficulty: 'advanced', estimatedMinutes: 40, caloriesMin: 280, caloriesMax: 400,
    equipment: ['none', 'dumbbell', 'mat'], tags: ['full body', 'advanced', 'hiit'],
    exercises: [
      { exerciseId: 'burpees', sets: 4, reps: 10, restSec: 90 },
      { exerciseId: 'squat', sets: 4, reps: 15, restSec: 60 },
      { exerciseId: 'pushup', sets: 4, reps: 12, restSec: 60 },
      { exerciseId: 'db_row', sets: 4, reps: 12, restSec: 60 },
      { exerciseId: 'plank', sets: 3, durationSec: 60, restSec: 30 },
      { exerciseId: 'bicycle_crunch', sets: 3, reps: 25, restSec: 30 },
    ],
  },
  {
    id: 'w_beginner_quick', name: '15-Min Quick Start',
    description: 'Short and effective session for busy days or absolute beginners.',
    focus: 'core', difficulty: 'beginner', estimatedMinutes: 15, caloriesMin: 90, caloriesMax: 140,
    equipment: ['none', 'mat'], tags: ['quick', 'beginner', 'bodyweight'],
    exercises: [
      { exerciseId: 'jumping_jacks', sets: 2, durationSec: 30, restSec: 15 },
      { exerciseId: 'squat', sets: 2, reps: 10, restSec: 30 },
      { exerciseId: 'incline_pushup', sets: 2, reps: 8, restSec: 30 },
      { exerciseId: 'plank', sets: 2, durationSec: 25, restSec: 20 },
    ],
  },
  {
    id: 'w_cardio_walk', name: 'Low-Impact Cardio',
    description: 'Joint-friendly cardio circuit — great for beginners or recovery.',
    focus: 'cardio', difficulty: 'beginner', estimatedMinutes: 20, caloriesMin: 100, caloriesMax: 160,
    equipment: ['none', 'mat'], tags: ['cardio', 'low impact', 'beginner'],
    exercises: [
      { exerciseId: 'jumping_jacks', sets: 3, durationSec: 30, restSec: 20 },
      { exerciseId: 'squat', sets: 3, reps: 12, restSec: 40 },
      { exerciseId: 'mountain_climbers', sets: 3, durationSec: 30, restSec: 30 },
      { exerciseId: 'crunch', sets: 3, reps: 15, restSec: 30 },
    ],
  },
  {
    id: 'w_chest_pushups', name: 'Push-up Progression',
    description: 'Bodyweight chest and arm workout with scalable difficulty.',
    focus: 'chest', difficulty: 'beginner', estimatedMinutes: 15, caloriesMin: 90, caloriesMax: 140,
    equipment: ['none'], tags: ['chest', 'bodyweight', 'push'],
    exercises: [
      { exerciseId: 'incline_pushup', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'pushup', sets: 3, reps: 10, restSec: 60 },
      { exerciseId: 'diamond_pushup', sets: 3, reps: 8, restSec: 60 },
      { exerciseId: 'tricep_dip', sets: 3, reps: 10, restSec: 45 },
    ],
  },
  {
    id: 'w_dumbbell_total', name: 'Dumbbell Total Body',
    description: 'One pair of dumbbells, full-body coverage.',
    focus: 'legs', difficulty: 'intermediate', estimatedMinutes: 35, caloriesMin: 200, caloriesMax: 300,
    equipment: ['dumbbell'], tags: ['dumbbell', 'full body', 'home'],
    exercises: [
      { exerciseId: 'squat', sets: 3, reps: 12, restSec: 60 },
      { exerciseId: 'db_press', sets: 3, reps: 10, restSec: 60 },
      { exerciseId: 'db_row', sets: 3, reps: 10, restSec: 60 },
      { exerciseId: 'bicep_curl', sets: 3, reps: 12, restSec: 45 },
      { exerciseId: 'shoulder_press', sets: 3, reps: 10, restSec: 60 },
      { exerciseId: 'plank', sets: 3, durationSec: 40, restSec: 30 },
    ],
  },
  {
    id: 'w_stretch_deep', name: 'Deep Stretch & Reset',
    description: 'Longer mobility session for tight hips, hamstrings and shoulders.',
    focus: 'mobility', difficulty: 'beginner', estimatedMinutes: 25, caloriesMin: 60, caloriesMax: 100,
    equipment: ['mat'], tags: ['mobility', 'stretching', 'yoga'],
    exercises: [
      { exerciseId: 'cat_cow', sets: 2, durationSec: 60, restSec: 10 },
      { exerciseId: 'hip_opener', sets: 2, durationSec: 60, restSec: 10 },
      { exerciseId: 'hamstring_stretch', sets: 2, durationSec: 60, restSec: 10 },
      { exerciseId: 'shoulder_dislocate', sets: 2, durationSec: 45, restSec: 10 },
    ],
  },
];

export const workoutById = (id: string) => WORKOUTS.find((w) => w.id === id);
export const WORKOUT_CATEGORIES = [...new Set(WORKOUTS.map((w) => w.focus))];
