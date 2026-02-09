import { usePreferences } from "@/context/PreferencesContext";
import { useWorkouts } from "@/context/WorkoutContext";
import DayCard from "@/components/DayCard";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const { workouts, logWorkout, deleteScheduledWorkout } =
    useWorkouts();
  const {
    t,
    colors,
    theme,
    language,
    toggleTheme,
    toggleLanguage,
  } = usePreferences();

  const [currentDate, setCurrentDate] = useState(
    new Date(),
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{
    date: number;
    month: number;
    year: number;
  } | null>(null);

  const weekDays = [
    t.monday,
    t.tuesday,
    t.wednesday,
    t.thursday,
    t.friday,
    t.saturday,
    t.sunday,
  ];

  // Belirtilen tarihin haftasının günlerini hesapla
  const getWeekDays = (baseDate: Date) => {
    const currentDay = baseDate.getDay(); // 0 = Pazar, 1 = Pazartesi, ...
    const monday = new Date(baseDate);

    // Pazartesi'yi bul
    const diff = currentDay === 0 ? -6 : 1 - currentDay;
    monday.setDate(baseDate.getDate() + diff);

    const days = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);

      days.push({
        name: weekDays[i],
        dayFullName: weekDays[i],
        fullDate: day.toLocaleDateString(
          language === "tr" ? "tr-TR" : "en-US",
          {
            day: "numeric",
            month: "long",
          },
        ),
        date: day.getDate(),
        month: day.getMonth(),
        year: day.getFullYear(),
        isToday:
          day.getDate() === today.getDate() &&
          day.getMonth() === today.getMonth() &&
          day.getFullYear() === today.getFullYear(),
      });
    }

    return days;
  };

  const weekDaysData = getWeekDays(currentDate);

  // Haftalık navigasyon fonksiyonları
  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  // Hafta başlangıç ve bitiş tarihlerini formatla
  const getWeekRange = () => {
    const monday = weekDaysData[0];
    const sunday = weekDaysData[6];

    const monthFormat =
      language === "tr" ? "short" : "short";
    const mondayStr = `${monday.date} ${new Date(monday.year, monday.month).toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", { month: monthFormat })}`;
    const sundayStr = `${sunday.date} ${new Date(sunday.year, sunday.month).toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", { month: monthFormat })}`;

    return `${mondayStr} - ${sundayStr}`;
  };

  // Belirli bir günde antrenman var mı kontrol et
  const hasWorkoutOnDate = (
    date: number,
    month: number,
    year: number,
  ) => {
    return workouts.some((workout) => {
      if (!workout.date) return false; // Tarihsiz şablonları atla
      const workoutDate = new Date(workout.date);
      return (
        workoutDate.getDate() === date &&
        workoutDate.getMonth() === month &&
        workoutDate.getFullYear() === year
      );
    });
  };

  // Benzersiz template isimlerini al (sadece template olanlar)
  const getUniqueWorkoutNames = () => {
    const templates = workouts.filter((w) => w.isTemplate);
    const uniqueNames = new Set(
      templates.map((w) => w.name),
    );
    return Array.from(uniqueNames).map((name) => {
      const template = templates.find(
        (t) => t.name === name,
      );
      return { name, templateId: template?.id || "" };
    });
  };

  // Seçilen gündeki antrenmanı getir (tek)
  const getWorkoutOnDate = (
    date: number,
    month: number,
    year: number,
  ) => {
    return workouts.find((workout) => {
      if (!workout.date) return false; // Tarihsiz şablonları atla
      const workoutDate = new Date(workout.date);
      return (
        workoutDate.getDate() === date &&
        workoutDate.getMonth() === month &&
        workoutDate.getFullYear() === year
      );
    });
  };

  // Seçilen gündeki TÜM antrenmanları getir
  const getWorkoutsOnDate = (
    date: number,
    month: number,
    year: number,
  ) => {
    return workouts.filter((workout) => {
      if (!workout.date) return false; // Tarihsiz şablonları atla
      const workoutDate = new Date(workout.date);
      return (
        workoutDate.getDate() === date &&
        workoutDate.getMonth() === month &&
        workoutDate.getFullYear() === year
      );
    });
  };

  // Seçilen gündeki antrenmanı sil (sadece zamanlanmış kopyayı)
  const handleRemoveWorkout = async (workoutId: string) => {
    await deleteScheduledWorkout(workoutId);
  };

  // Gün kartına tıklandığında
  const handleDayPress = (day: {
    date: number;
    month: number;
    year: number;
  }) => {
    setSelectedDay(day);
    setModalVisible(true);
  };

  // Antrenman seç ve takvime ekle
  const handleWorkoutSelect = async (
    templateId: string,
  ) => {
    if (!selectedDay) return;

    // Duplicate check - aynı isimli antrenman var mı?
    const template = workouts.find(
      (w) => w.id === templateId && w.isTemplate,
    );
    if (!template) return;

    const existingWorkouts = getWorkoutsOnDate(
      selectedDay.date,
      selectedDay.month,
      selectedDay.year,
    );

    // Aynı isimdeki antrenman zaten eklenmiş mi?
    const isDuplicate = existingWorkouts.some(
      (workout) => workout.name === template.name,
    );

    if (isDuplicate) {
      Alert.alert(t.warning, t.alreadyAdded);
      return;
    }

    // Seçilen tarihe logla (deep copy ile)
    const selectedDate = new Date(
      selectedDay.year,
      selectedDay.month,
      selectedDay.date,
    );

    await logWorkout(
      templateId,
      selectedDate.toISOString(),
    );

    // Modal açık kalsın - çoklu ekleme için
    // setModalVisible(false);
    // setSelectedDay(null);
  };

  // Gelecek haftaya gitmeyi engelle
  const isCurrentWeek = () => {
    const today = new Date();
    const todayMonday = new Date(today);
    const currentDay = today.getDay();
    const diff = currentDay === 0 ? -6 : 1 - currentDay;
    todayMonday.setDate(today.getDate() + diff);
    todayMonday.setHours(0, 0, 0, 0);

    const selectedMonday = new Date(currentDate);
    const selectedDay = currentDate.getDay();
    const selectedDiff =
      selectedDay === 0 ? -6 : 1 - selectedDay;
    selectedMonday.setDate(
      currentDate.getDate() + selectedDiff,
    );
    selectedMonday.setHours(0, 0, 0, 0);

    return (
      selectedMonday.getTime() === todayMonday.getTime()
    );
  };

  const dynamicStyles = createDynamicStyles(colors);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Haftalık Görünüm */}
        <View style={styles.weekContainer}>
          {/* Week Navigator */}
          <View style={styles.weekNavigator}>
            <TouchableOpacity
              onPress={goToPreviousWeek}
              style={[
                styles.navButton,
                { backgroundColor: colors.surface },
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={24}
                color={colors.text}
              />
            </TouchableOpacity>

            <View style={styles.weekRangeContainer}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: colors.text },
                ]}
              >
                {getWeekRange()}
              </Text>
            </View>

            <TouchableOpacity
              onPress={goToNextWeek}
              disabled={isCurrentWeek()}
              style={[
                styles.navButton,
                { backgroundColor: colors.surface },
                isCurrentWeek() && { opacity: 0.3 },
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={24}
                color={colors.text}
              />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              styles.weekSubtitle,
              { color: colors.textSecondary },
            ]}
          >
            {t.tapToAddWorkout}
          </Text>
          <View style={styles.weekDaysList}>
            {weekDaysData.map((day, index) => {
              const dayWorkouts = getWorkoutsOnDate(
                day.date,
                day.month,
                day.year,
              );
              return (
                <DayCard
                  key={index}
                  day={day}
                  workouts={dayWorkouts}
                  isToday={day.isToday}
                  onPress={() => handleDayPress(day)}
                  colors={colors}
                  todayCardStyle={dynamicStyles.todayCard}
                  todayTextStyle={dynamicStyles.todayText}
                />
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Antrenman Seçme/Silme Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.text },
                ]}
              >
                {selectedDay
                  ? `${selectedDay.date} ${new Date(selectedDay.year, selectedDay.month).toLocaleDateString(language === "tr" ? "tr-TR" : "en-US", { month: "long" })}`
                  : t.addWorkout}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
              >
                <Ionicons
                  name="close"
                  size={28}
                  color={colors.text}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
            >
              {/* Bölüm 1: Mevcut Antrenmanlar */}
              {selectedDay &&
                getWorkoutsOnDate(
                  selectedDay.date,
                  selectedDay.month,
                  selectedDay.year,
                ).length > 0 && (
                  <View
                    style={styles.currentWorkoutsSection}
                  >
                    <Text
                      style={[
                        styles.sectionHeader,
                        { color: colors.text },
                      ]}
                    >
                      {t.scheduledWorkouts}
                    </Text>
                    {getWorkoutsOnDate(
                      selectedDay.date,
                      selectedDay.month,
                      selectedDay.year,
                    ).map((workout) => (
                      <View
                        key={workout.id}
                        style={[
                          styles.workoutListItem,
                          {
                            backgroundColor:
                              colors.background,
                            borderColor: colors.border,
                          },
                        ]}
                      >
                        <View
                          style={styles.workoutItemLeft}
                        >
                          <Ionicons
                            name="barbell"
                            size={24}
                            color={colors.primary}
                          />
                          <Text
                            style={[
                              styles.workoutItemName,
                              { color: colors.text },
                            ]}
                          >
                            {workout.name}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() =>
                            handleRemoveWorkout(workout.id)
                          }
                          style={styles.deleteIconButton}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={24}
                            color={colors.error}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

              {/* Bölüm 2: Antrenman Ekle Butonu */}
              <Text
                style={[
                  styles.sectionHeader,
                  { color: colors.text },
                ]}
              >
                {selectedDay &&
                getWorkoutsOnDate(
                  selectedDay.date,
                  selectedDay.month,
                  selectedDay.year,
                ).length > 0
                  ? t.addWorkout
                  : t.selectWorkout}
              </Text>

              {getUniqueWorkoutNames().length === 0 ? (
                <View style={styles.emptyModal}>
                  <Ionicons
                    name="fitness-outline"
                    size={64}
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.emptyModalText,
                      { color: colors.text },
                    ]}
                  >
                    {t.noTemplates}
                  </Text>
                  <Text
                    style={[
                      styles.emptyModalSubtext,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {t.createTemplate}
                  </Text>
                </View>
              ) : (
                <View style={styles.addWorkoutSection}>
                  {getUniqueWorkoutNames().map((item) => (
                    <TouchableOpacity
                      key={item.templateId}
                      style={[
                        styles.workoutItemFullWidth,
                        {
                          backgroundColor:
                            colors.background,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() =>
                        handleWorkoutSelect(item.templateId)
                      }
                      activeOpacity={0.7}
                    >
                      <View
                        style={styles.workoutItemContent}
                      >
                        <Ionicons
                          name="barbell"
                          size={28}
                          color={colors.primary}
                        />
                        <Text
                          style={[
                            styles.workoutItemNameFullWidth,
                            { color: colors.text },
                          ]}
                        >
                          {item.name}
                        </Text>
                      </View>
                      <Ionicons
                        name="add-circle"
                        size={28}
                        color={colors.secondary}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Dynamic styles based on theme
const createDynamicStyles = (colors: any) =>
  StyleSheet.create({
    todayCard: {
      borderColor: colors.primary,
      borderWidth: 2,
    },
    todayText: {
      color: colors.text,
    },
  });

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  weekContainer: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  weekNavigator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  weekRangeContainer: {
    flex: 1,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  weekSubtitle: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: "center",
  },
  weekDaysList: {
    flexDirection: "column",
    gap: 12,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  emptyModal: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyModalText: {
    fontSize: 18,
    marginTop: 16,
    fontWeight: "600",
  },
  emptyModalSubtext: {
    fontSize: 14,
    marginTop: 8,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    marginTop: 8,
  },
  currentWorkoutsSection: {
    marginBottom: 24,
  },
  workoutListItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  workoutItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  workoutItemName: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  deleteIconButton: {
    padding: 4,
  },
  addWorkoutSection: {
    marginTop: 8,
  },
  workoutItemFullWidth: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 2,
  },
  workoutItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flex: 1,
  },
  workoutItemNameFullWidth: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
  },
});
