import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface CustomGoal {
  id: string;
  title: string;
  target: number;
  unit: string;
  current: number;
  createdAt: number;
}

interface GoalsState {
  custom: CustomGoal[];
  add: (g: Omit<CustomGoal, 'id' | 'createdAt' | 'current'>) => void;
  remove: (id: string) => void;
  setCurrent: (id: string, v: number) => void;
}

export const useGoalsStore = create<GoalsState>()(
  persist(
    (set) => ({
      custom: [],
      add: (g) => set((s) => ({ custom: [...s.custom, { ...g, id: `g_${Date.now()}`, current: 0, createdAt: Date.now() }] })),
      remove: (id) => set((s) => ({ custom: s.custom.filter((g) => g.id !== id) })),
      setCurrent: (id, v) => set((s) => ({ custom: s.custom.map((g) => (g.id === id ? { ...g, current: v } : g)) })),
    }),
    { name: 'vaibhavfit-goals', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
