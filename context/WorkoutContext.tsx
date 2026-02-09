import { Exercise } from "@/constants/exercises";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Workout,
  WorkoutSet,
  WorkoutExercise,
  UserProfile,
} from "@/types";

// Re-export types for backward compatibility
export type { Workout, WorkoutSet, WorkoutExercise, UserProfile };

interface WorkoutContextType {
  workouts: Workout[];
  userProfile: UserProfile;
  addWorkout: (
    workout: Omit<Workout, "id">,
  ) => Promise<void>;
  logWorkout: (
    templateId: string,
    date: string,
  ) => Promise<void>;
  addWorkoutToSchedule: (
    templateId: string,
    date: string,
  ) => Promise<void>;
  updateWorkout: (
    id: string,
    updatedWorkout: Omit<Workout, "id">,
  ) => Promise<void>;
  deleteWorkout: (id: string) => Promise<void>;
  deleteScheduledWorkout: (id: string) => Promise<void>;
  updateUserProfile: (
    newData: Partial<UserProfile>,
  ) => Promise<void>;
  clearUserProfile: () => Promise<void>;
  isLoading: boolean;
}

const WorkoutContext = createContext<
  WorkoutContextType | undefined
>(undefined);

const STORAGE_KEY = "@workoutTracker:workouts";
const PROFILE_STORAGE_KEY = "@workoutTracker:userProfile";

export function WorkoutProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [userProfile, setUserProfile] =
    useState<UserProfile>({
      name: "Kullanıcı",
      weight: "",
      height: "",
      targetWeight: "",
    });
  const [isLoading, setIsLoading] = useState(true);

  // Verileri yükle
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedWorkouts, storedProfile] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(PROFILE_STORAGE_KEY),
        ]);

      if (storedWorkouts) {
        const parsed = JSON.parse(storedWorkouts);
        setWorkouts(parsed);
      }

      if (storedProfile) {
        const parsedProfile = JSON.parse(storedProfile);
        setUserProfile(parsedProfile);
      }
    } catch (error) {
      console.error("Veriler yüklenirken hata:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveWorkouts = async (
    updatedWorkouts: Workout[],
  ) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedWorkouts),
      );
    } catch (error) {
      console.error(
        "Antrenmanlar kaydedilirken hata:",
        error,
      );
    }
  };

  const addWorkout = async (
    workout: Omit<Workout, "id">,
  ) => {
    const newWorkout: Workout = {
      ...workout,
      id: Date.now().toString(),
      isTemplate: true, // Orijinal şablon olarak işaretle
      isScheduled: false,
      date: undefined, // Şablonlar tarihi yok
    };
    const updatedWorkouts = [newWorkout, ...workouts];
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Antrenman logla (Deep copy oluştur, yeni ID ver, tarihe kaydet)
  const logWorkout = async (
    templateId: string,
    date: string,
  ) => {
    const template = workouts.find(
      (w) => w.id === templateId && w.isTemplate,
    );
    if (!template) return;

    // Deep copy - tamamen bağımsız kopya
    const loggedWorkout: Workout = {
      id: `log_${Date.now()}`, // Yeni benzersiz ID
      name: template.name,
      exercises: JSON.parse(
        JSON.stringify(template.exercises),
      ), // Deep copy
      date: date,
      duration: template.duration,
      isTemplate: false,
      templateId: template.id, // Hangi şablondan geldiğini kaydet
      isScheduled: true,
    };

    const updatedWorkouts = [loggedWorkout, ...workouts];
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Takvime antrenman ekle (Template'in kopyasını oluştur)
  const addWorkoutToSchedule = async (
    templateId: string,
    date: string,
  ) => {
    const template = workouts.find(
      (w) => w.id === templateId,
    );
    if (!template) return;

    const scheduledWorkout: Workout = {
      ...template,
      id: `scheduled_${Date.now()}`, // Yeni unique ID
      date: date,
      isTemplate: false,
      templateId: template.id, // Hangi template'den geldiğini kaydet
      isScheduled: true,
    };

    const updatedWorkouts = [scheduledWorkout, ...workouts];
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Antrenmanı güncelle
  const updateWorkout = async (
    id: string,
    updatedWorkout: Omit<Workout, "id">,
  ) => {
    const updatedWorkouts = workouts.map((w) =>
      w.id === id ? { ...updatedWorkout, id } : w,
    );
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Template'i sil (tüm zamanlanmış kopyalarıyla birlikte)
  const deleteWorkout = async (id: string) => {
    const updatedWorkouts = workouts.filter(
      (w) => w.id !== id && w.templateId !== id, // Template ve onun kopyalarını sil
    );
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Sadece zamanlanmış kopyayı sil (Template'e dokunma)
  const deleteScheduledWorkout = async (id: string) => {
    const updatedWorkouts = workouts.filter(
      (w) => w.id !== id,
    );
    setWorkouts(updatedWorkouts);
    await saveWorkouts(updatedWorkouts);
  };

  // Profil güncelle
  const updateUserProfile = async (
    newData: Partial<UserProfile>,
  ) => {
    try {
      const updatedProfile = { ...userProfile, ...newData };
      setUserProfile(updatedProfile);
      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(updatedProfile),
      );
    } catch (error) {
      console.error("Profil güncellenirken hata:", error);
    }
  };

  // Sadece profil verilerini sıfırla (workouts'lara dokunma)
  const clearUserProfile = async () => {
    try {
      const defaultProfile = {
        name: "Kullanıcı",
        weight: "",
        height: "",
        targetWeight: "",
      };
      setUserProfile(defaultProfile);
      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(defaultProfile),
      );
    } catch (error) {
      console.error("Profil silinirken hata:", error);
    }
  };

  return (
    <WorkoutContext.Provider
      value={{
        workouts,
        userProfile,
        addWorkout,
        logWorkout,
        addWorkoutToSchedule,
        updateWorkout,
        deleteWorkout,
        deleteScheduledWorkout,
        updateUserProfile,
        clearUserProfile,
        isLoading,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkouts() {
  const context = useContext(WorkoutContext);
  if (context === undefined) {
    throw new Error(
      "useWorkouts must be used within a WorkoutProvider",
    );
  }
  return context;
}
