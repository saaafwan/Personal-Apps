export interface Exercise {
  id: string;
  name: string;
  sets: Set[];
}

export interface Set {
  id: string;
  reps: number;
  weight: number;
  isCompleted: boolean;
}

export interface Workout {
  id: string;
  date: string;
  name: string;
  exercises: Exercise[];
}

export interface FoodLog {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  time: string;
}

export interface MacroGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface ProgressEntry {
  id: string;
  date: string;
  weight: number;
  bodyFat?: number;
}

export type TabType = 'workout' | 'macros' | 'progress' | 'library' | 'coach';
