import { usePreferences } from "@/context/PreferencesContext";
import { useWorkouts } from "@/context/WorkoutContext";
import { Workout } from "@/types";
import WorkoutCard from "@/components/WorkoutCard";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function WorkoutsScreen() {
  const router = useRouter();
  const { workouts, isLoading, deleteWorkout } =
    useWorkouts();
  const { colors, t } = usePreferences();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedWorkout, setSelectedWorkout] =
    useState<Workout | null>(null);

  // Sadece template antrenmanları göster (Antrenmanlarım sekmesinde takvim kopyaları görünmesin)
  const templateWorkouts = workouts.filter(
    (w) => w.isTemplate,
  );

  if (isLoading) {
    return (
      <View
        style={[
          styles.container,
          styles.centerContent,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={colors.primary}
        />
      </View>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "Şablon";
    const date = new Date(dateString);
    return date.toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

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
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[styles.title, { color: colors.text }]}
          >
            {t.myWorkouts}
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: colors.textSecondary },
            ]}
          >
            {t.trackProgress}
          </Text>
        </View>

        {/* Antrenman Listesi */}
        {templateWorkouts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="barbell-outline"
              size={100}
              color={colors.textTertiary}
            />
            <Text
              style={[
                styles.emptyTitle,
                { color: colors.text },
              ]}
            >
              {t.noWorkoutsYet}
            </Text>
            <Text
              style={[
                styles.emptySubtitle,
                { color: colors.textSecondary },
              ]}
            >
              {t.startFirstWorkout}
            </Text>
          </View>
        ) : (
          <View style={styles.workoutsList}>
            {templateWorkouts.map((workout) => (
              <WorkoutCard
                key={workout.id}
                workout={workout}
                backgroundColor={colors.surface}
                borderColor={colors.border}
                textColor={colors.text}
                secondaryTextColor={colors.textSecondary}
                primaryColor={colors.primary}
                secondaryColor={colors.secondary}
                errorColor={colors.error}
                onPress={() => {
                  setSelectedWorkout(workout);
                  setModalVisible(true);
                }}
                onDelete={() => deleteWorkout(workout.id)}
              />
            ))}
          </View>
        )}

        {/* Ekle Butonu */}
        <TouchableOpacity
          style={[
            styles.addButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
          onPress={() => router.push("/workout-logger")}
        >
          <Ionicons
            name="add"
            size={24}
            color={colors.primary}
          />
          <Text
            style={[
              styles.addButtonText,
              { color: colors.primary },
            ]}
          >
            {t.addWorkout}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Antrenman Detay Modal */}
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
                {selectedWorkout?.name}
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
              <Text
                style={[
                  styles.modalDate,
                  { color: colors.textSecondary },
                ]}
              >
                {selectedWorkout &&
                  formatDate(selectedWorkout.date)}
              </Text>

              {/* Düzenle Butonu */}
              <TouchableOpacity
                style={[
                  styles.editButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={() => {
                  setModalVisible(false);
                  router.push({
                    pathname: "/workout-logger",
                    params: { id: selectedWorkout?.id },
                  });
                }}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="create-outline"
                  size={24}
                  color="#fff"
                />
                <Text style={styles.editButtonText}>
                  {t.editWorkout}
                </Text>
              </TouchableOpacity>

              {selectedWorkout?.exercises.map(
                (exercise, index) => (
                  <View
                    key={index}
                    style={[
                      styles.exerciseCard,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <View style={styles.exerciseHeader}>
                      <Ionicons
                        name={exercise.exercise.icon as any}
                        size={24}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.exerciseName,
                          { color: colors.text },
                        ]}
                      >
                        {exercise.exercise.name}
                      </Text>
                    </View>

                    <View style={styles.setsContainer}>
                      {exercise.sets.map(
                        (set, setIndex) => (
                          <View
                            key={setIndex}
                            style={styles.setRow}
                          >
                            <Text
                              style={[
                                styles.setNumber,
                                {
                                  color:
                                    colors.textSecondary,
                                },
                              ]}
                            >
                              Set {setIndex + 1}
                            </Text>
                            {!exercise.exercise
                              .isBodyweight && (
                              <Text
                                style={[
                                  styles.setDetail,
                                  { color: colors.text },
                                ]}
                              >
                                {set.weight} kg
                              </Text>
                            )}
                            <Text
                              style={[
                                styles.setDetail,
                                { color: colors.text },
                              ]}
                            >
                              {set.reps} tekrar
                            </Text>
                          </View>
                        ),
                      )}
                    </View>
                  </View>
                ),
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  workoutsList: {
    padding: 20,
    paddingTop: 0,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 32,
  },
  addButton: {
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 8,
    borderWidth: 1,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "bold",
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
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    flex: 1,
  },
  modalDate: {
    fontSize: 14,
    marginBottom: 16,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    gap: 10,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
  exerciseCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  exerciseHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
  },
  setsContainer: {
    gap: 8,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 12,
  },
  setNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#03DAC6",
    minWidth: 50,
  },
  setDetail: {
    fontSize: 14,
    color: "#9CA3AF",
  },
});
