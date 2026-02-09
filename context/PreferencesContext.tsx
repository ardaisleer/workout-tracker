import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type Theme = "dark" | "light";
export type Language = "en" | "tr";

interface Translations {
  greeting: string;
  thisWeek: string;
  tapToAddWorkout: string;
  addWorkout: string;
  removeWorkout: string;
  close: string;
  warning: string;
  alreadyAdded: string;
  workouts: string;
  calendar: string;
  profile: string;
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
  total: string;
  thisMonth: string;
  selectWorkout: string;
  noTemplates: string;
  createTemplate: string;
  scheduledWorkouts: string;
  myWorkouts: string;
  trackProgress: string;
  noWorkoutsYet: string;
  startFirstWorkout: string;
  editWorkout: string;
  bodyAnalysis: string;
  height: string;
  weight: string;
  target: string;
  bmi: string;
  resetBodyData: string;
  resetConfirm: string;
  resetSuccess: string;
  cancel: string;
  reset: string;
  editName: string;
  newWorkout: string;
  exerciseNamePlaceholder: string;
  addExercise: string;
  save: string;
  set: string;
  reps: string;
  weight: string;
  time: string;
  distance: string;
  addSet: string;
  finishWorkout: string;
  selectExercise: string;
  searchExercise: string;
  success: string;
  workoutSaved: string;
  workoutUpdated: string;
}

const translations: Record<Language, Translations> = {
  en: {
    greeting: "Welcome",
    thisWeek: "This Week",
    tapToAddWorkout: "Tap a day to add workout",
    addWorkout: "Add Workout",
    removeWorkout: "Remove Workout",
    close: "Close",
    warning: "Warning",
    alreadyAdded:
      "This workout is already added to this date.",
    workouts: "Workouts",
    calendar: "Calendar",
    profile: "Profile",
    monday: "Monday",
    tuesday: "Tuesday",
    wednesday: "Wednesday",
    thursday: "Thursday",
    friday: "Friday",
    saturday: "Saturday",
    sunday: "Sunday",
    total: "Total",
    thisMonth: "This Month",
    selectWorkout: "Select Workout",
    noTemplates: "No workout templates found",
    createTemplate: "Create a template first",
    scheduledWorkouts: "Scheduled Workouts",
    myWorkouts: "My Workouts",
    trackProgress: "Track your past workouts and progress",
    noWorkoutsYet: "No Workouts Yet",
    startFirstWorkout: "Start your first workout!",
    editWorkout: "Edit Workout",
    bodyAnalysis: "Body Analysis",
    height: "Height",
    weight: "Weight",
    target: "Target",
    bmi: "BMI",
    resetBodyData: "Reset Body Data",
    resetConfirm:
      "Height, weight and target will be deleted. Your workouts will be preserved. Are you sure?",
    resetSuccess: "Body data reset!",
    cancel: "Cancel",
    reset: "Reset",
    editName: "Tap to edit",
    newWorkout: "New Workout",
    exerciseNamePlaceholder: "Workout Name",
    addExercise: "Add Exercise",
    save: "Save",
    set: "Set",
    reps: "Reps",
    weight: "Weight",
    time: "Time",
    distance: "Distance",
    addSet: "Add Set",
    finishWorkout: "Finish Workout",
    selectExercise: "Select Exercise",
    searchExercise: "Search exercise...",
    success: "Success",
    workoutSaved: "Workout saved successfully!",
    workoutUpdated: "Workout updated successfully!",
  },
  tr: {
    greeting: "Hoş Geldin",
    thisWeek: "Bu Hafta",
    tapToAddWorkout: "Bir güne dokun ve antrenman ekle",
    addWorkout: "Antrenman Ekle",
    removeWorkout: "Antrenmanı Kaldır",
    close: "Kapat",
    warning: "Uyarı",
    alreadyAdded: "Bu antrenman bu tarihe zaten eklenmiş.",
    workouts: "Antrenmanlar",
    calendar: "Takvim",
    profile: "Profil",
    monday: "Pazartesi",
    tuesday: "Salı",
    wednesday: "Çarşamba",
    thursday: "Perşembe",
    friday: "Cuma",
    saturday: "Cumartesi",
    sunday: "Pazar",
    total: "Toplam",
    thisMonth: "Bu Ay",
    selectWorkout: "Antrenman Seç",
    noTemplates: "Antrenman şablonu bulunamadı",
    createTemplate: "Önce bir şablon oluşturun",
    scheduledWorkouts: "Planlanan Antrenmanlar",
    myWorkouts: "Antrenmanlarım",
    trackProgress:
      "Geçmiş antrenmanlarını ve ilerlemeni takip et",
    noWorkoutsYet: "Henüz Antrenman Yok",
    startFirstWorkout: "İlk antrenmanını başlatarak başla!",
    editWorkout: "Antrenmanı Düzenle",
    bodyAnalysis: "Vücut Analizi",
    height: "Boy",
    weight: "Kilo",
    target: "Hedef",
    bmi: "BMI",
    resetBodyData: "Vücut Değerlerini Sıfırla",
    resetConfirm:
      "Boy, kilo ve hedef bilgileriniz silinecek. Antrenmanlarınız korunacaktır. Emin misiniz?",
    resetSuccess: "Vücut değerleri sıfırlandı!",
    cancel: "İptal",
    reset: "Sıfırla",
    editName: "Düzenlemek için tıkla",
    newWorkout: "Yeni Antrenman",
    exerciseNamePlaceholder: "Antrenman Adı",
    addExercise: "Egzersiz Ekle",
    save: "Kaydet",
    set: "Set",
    reps: "Tekrar",
    weight: "Ağırlık",
    time: "Süre",
    distance: "Mesafe",
    addSet: "Set Ekle",
    finishWorkout: "Antrenmanı Bitir",
    selectExercise: "Egzersiz Seç",
    searchExercise: "Egzersiz ara...",
    success: "Başarılı",
    workoutSaved: "Antrenman başarıyla kaydedildi!",
    workoutUpdated: "Antrenman başarıyla güncellendi!",
  },
};

export const Colors = {
  dark: {
    background: "#121212",
    surface: "#1E1E1E",
    surfaceVariant: "#2A2A2A",
    text: "#FFFFFF",
    textSecondary: "#888888",
    textTertiary: "#666666",
    primary: "#BB86FC",
    secondary: "#03DAC6",
    accent: "#FF6B6B",
    success: "#43e97b",
    warning: "#f093fb",
    error: "#CF6679",
    border: "#333333",
  },
  light: {
    background: "#FFFFFF",
    surface: "#F5F5F5",
    surfaceVariant: "#E0E0E0",
    text: "#000000",
    textSecondary: "#666666",
    textTertiary: "#999999",
    primary: "#6200EE",
    secondary: "#018786",
    accent: "#FF5252",
    success: "#4CAF50",
    warning: "#FF9800",
    error: "#B00020",
    border: "#CCCCCC",
  },
};

interface PreferencesContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  toggleLanguage: () => void;
  t: Translations;
  colors: typeof Colors.dark;
}

const PreferencesContext = createContext<
  PreferencesContextType | undefined
>(undefined);

const THEME_STORAGE_KEY = "@workoutTracker:theme";
const LANGUAGE_STORAGE_KEY = "@workoutTracker:language";

export function PreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const [storedTheme, storedLanguage] =
        await Promise.all([
          AsyncStorage.getItem(THEME_STORAGE_KEY),
          AsyncStorage.getItem(LANGUAGE_STORAGE_KEY),
        ]);

      if (storedTheme) setTheme(storedTheme as Theme);
      if (storedLanguage)
        setLanguage(storedLanguage as Language);
    } catch (error) {
      console.error("Preferences yüklenirken hata:", error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = theme === "dark" ? "light" : "dark";
      setTheme(newTheme);
      await AsyncStorage.setItem(
        THEME_STORAGE_KEY,
        newTheme,
      );
    } catch (error) {
      console.error("Theme kaydedilirken hata:", error);
    }
  };

  const toggleLanguage = async () => {
    try {
      const newLanguage = language === "en" ? "tr" : "en";
      setLanguage(newLanguage);
      await AsyncStorage.setItem(
        LANGUAGE_STORAGE_KEY,
        newLanguage,
      );
    } catch (error) {
      console.error("Language kaydedilirken hata:", error);
    }
  };

  const t = translations[language];
  const colors = Colors[theme];

  return (
    <PreferencesContext.Provider
      value={{
        theme,
        language,
        toggleTheme,
        toggleLanguage,
        t,
        colors,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error(
      "usePreferences must be used within a PreferencesProvider",
    );
  }
  return context;
}
