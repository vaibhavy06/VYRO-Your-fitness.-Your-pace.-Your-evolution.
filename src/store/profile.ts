import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type FitnessGoal =
  | 'muscle_building'
  | 'general_fitness'
  | 'strength'
  | 'endurance'
  | 'weight_management'
  | 'flexibility'
  | 'consistency';

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Profile {
  name: string;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  goal: FitnessGoal | null;
  experience: ExperienceLevel | null;
  workoutDaysPerWeek: number;
  workoutMinutes: number;
  location: 'home' | 'gym' | null;
  equipment: string[];
  preferredTime: string | null;
  stepGoal: number;
  workoutGoalPerWeek: number;
  activeMinutesGoal: number;
  photoUri: string | null;
  bio: string;
  education: string;
  research: string;
  interests: string[];
  githubUrl: string;
  linkedinUrl: string;
  leetcodeUrl: string;
}

export const defaultProfile: Profile = {
  name: '',
  age: null,
  heightCm: null,
  weightKg: null,
  goal: null,
  experience: null,
  workoutDaysPerWeek: 4,
  workoutMinutes: 30,
  location: null,
  equipment: ['none'],
  preferredTime: null,
  stepGoal: 8000,
  workoutGoalPerWeek: 4,
  activeMinutesGoal: 30,
  photoUri: null,
  bio: 'I am a computer science student interested in building technology, researching intelligent systems, and continuously improving myself.',
  education: 'Maharana Pratap Engineering College, MPGI — B.Tech Computer Science Engineering (2nd year)',
  research: 'Neuromorphic Computing — Research Intern, IIT Kanpur',
  interests: ['AI & ML', 'Robotics', 'Software Engineering', 'Fitness & Personal Development'],
  githubUrl: 'https://github.com/vaibhavy06',
  linkedinUrl: 'https://www.linkedin.com/in/vaibhav-yadav-59a716355/',
  leetcodeUrl: 'https://leetcode.com/u/vaibhavyadav_2006/',
};

interface ProfileState extends Profile {
  update: (patch: Partial<Profile>) => void;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      ...defaultProfile,
      update: (patch) => set(patch),
      reset: () => set(defaultProfile),
    }),
    {
      name: 'vaibhavfit-profile',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
