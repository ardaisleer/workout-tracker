import { Exercise } from "@/constants/exercises";

export interface WorkoutSet {
  weight: string;
  reps: string;
}

export interface WorkoutExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
}

export interface Workout {
  id: string;
  name: string;
  exercises: WorkoutExercise[];
  date?: string; // Optional - şablonlarda yok, log'larda var
  duration?: number; // dakika cinsinden
  isTemplate?: boolean; // Antrenmanlarım sekmesindeki orijinal şablon
  templateId?: string; // Takvime eklenmiş kopyaların hangi template'den geldiği
  isScheduled?: boolean; // Takvime planlanmış mı?
}

export interface UserProfile {
  name: string;
  weight: string;
  height: string;
  targetWeight: string;
}

export interface DayData {
  name: string;
  dayFullName: string;
  fullDate: string;
  date: number;
  month: number;
  year: number;
  isToday: boolean;
}
