import { EXERCISES, Exercise } from "@/constants/exercises";
import { usePreferences } from "@/context/PreferencesContext";
import { useWorkouts } from "@/context/WorkoutContext";
import { WorkoutExercise } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import {
  useLocalSearchParams,
  useNavigation,
  useRouter,
} from "expo-router";
import {
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function WorkoutLoggerScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { addWorkout, updateWorkout, workouts } =
    useWorkouts();
  const { colors, theme, t } = usePreferences();
  const [workoutName, setWorkoutName] = useState("");
  const [selectedExercises, setSelectedExercises] =
    useState<WorkoutExercise[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isEditingTitle, setIsEditingTitle] =
    useState(false);
  const [editingWorkoutId, setEditingWorkoutId] = useState<
    string | null
  >(null);

  // Düzenleme modu - mevcut antrenmanı yükle
  useEffect(() => {
    if (params.id && typeof params.id === "string") {
      const workoutToEdit = workouts.find(
        (w) => w.id === params.id,
      );
      if (workoutToEdit) {
        setEditingWorkoutId(workoutToEdit.id);
        setWorkoutName(workoutToEdit.name);
        setSelectedExercises(workoutToEdit.exercises);
        navigation.setOptions({ title: t.editWorkout });
      }
    } else {
      setWorkoutName(t.newWorkout);
      navigation.setOptions({ title: t.newWorkout });
    }
  }, [params.id, workouts, t, navigation]);

  // Header stil ayarlarını temaya göre güncelle
  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor:
          theme === "dark" ? "#121212" : "#FFFFFF",
      },
      headerTintColor:
        theme === "dark" ? "#FFFFFF" : "#000000",
      headerTitleStyle: {
        color: theme === "dark" ? "#FFFFFF" : "#000000",
      },
    });
  }, [navigation, theme]);

  // Egzersiz arama
  const filteredExercises = EXERCISES.filter(
    (exercise) =>
      exercise.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      exercise.category
        .toLowerCase()
        .includes(searchQuery.toLowerCase()),
  );

  // Egzersiz ekle
  const addExercise = (exercise: Exercise) => {
    setSelectedExercises([
      ...selectedExercises,
      {
        exercise,
        sets: [{ weight: "", reps: "" }],
      },
    ]);
    setModalVisible(false);
    setSearchQuery("");
  };

  // Set ekle
  const addSet = (exerciseIndex: number) => {
    const updated = [...selectedExercises];
    updated[exerciseIndex].sets.push({
      weight: "",
      reps: "",
    });
    setSelectedExercises(updated);
  };

  // Set güncelle
  const updateSet = (
    exerciseIndex: number,
    setIndex: number,
    field: "weight" | "reps",
    value: string,
  ) => {
    // Input validasyonu - sadece rakam ve nokta
    const cleanValue = value.replace(/[^0-9.]/g, "");
    const updated = [...selectedExercises];
    updated[exerciseIndex].sets[setIndex][field] =
      cleanValue;
    setSelectedExercises(updated);
  };

  // Set sil
  const removeSet = (
    exerciseIndex: number,
    setIndex: number,
  ) => {
    const updated = [...selectedExercises];
    updated[exerciseIndex].sets.splice(setIndex, 1);
    setSelectedExercises(updated);
  };

  // Egzersiz sil
  const removeExercise = (exerciseIndex: number) => {
    const updated = [...selectedExercises];
    updated.splice(exerciseIndex, 1);
    setSelectedExercises(updated);
  };

  // Antrenmanı bitir veya güncelle
  const finishWorkout = async () => {
    if (selectedExercises.length === 0) {
      Alert.alert(
        "Uyarı",
        "Lütfen en az bir egzersiz ekleyin!",
      );
      return;
    }

    if (editingWorkoutId) {
      // Düzenleme modu - mevcut antrenmanı güncelle
      await updateWorkout(editingWorkoutId, {
        name: workoutName,
        exercises: selectedExercises,
        isTemplate: true,
        isScheduled: false,
      });
      Alert.alert(t.success, t.workoutUpdated);
    } else {
      // Yeni oluşturma modu - sadece şablon olarak kaydet (tarihsiz)
      await addWorkout({
        name: workoutName,
        exercises: selectedExercises,
      });
      Alert.alert(t.success, t.workoutSaved);
    }

    router.back();
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 10,
            backgroundColor: colors.primary,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color="#fff"
          />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.titleContainer}
          onPress={() => setIsEditingTitle(true)}
          activeOpacity={1}
        >
          <TextInput
            style={[
              styles.workoutNameInput,
              { color: "#fff" },
            ]}
            value={workoutName}
            onChangeText={setWorkoutName}
            placeholder={t.exerciseNamePlaceholder}
            placeholderTextColor="#CCCCCC"
            onFocus={() => setIsEditingTitle(true)}
            onBlur={() => setIsEditingTitle(false)}
          />
          {!isEditingTitle && (
            <Ionicons
              name="pencil"
              size={18}
              color="#FFFFFF"
              style={styles.editIcon}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Seçili Egzersizler */}
        {selectedExercises.map((item, exerciseIndex) => (
          <View
            key={exerciseIndex}
            style={[
              styles.exerciseCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.exerciseHeader}>
              <View style={styles.exerciseInfo}>
                <Ionicons
                  name={item.exercise.icon as any}
                  size={24}
                  color="#BB86FC"
                />
                <View style={styles.exerciseTitleContainer}>
                  <Text
                    style={[
                      styles.exerciseName,
                      { color: colors.text },
                    ]}
                  >
                    {item.exercise.name}
                  </Text>
                  <Text
                    style={[
                      styles.exerciseCategory,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {item.exercise.category}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() =>
                  removeExercise(exerciseIndex)
                }
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color="#CF6679"
                />
              </TouchableOpacity>
            </View>

            {/* Set Listesi */}
            {item.sets.map((set, setIndex) => (
              <View key={setIndex} style={styles.setRow}>
                <Text style={styles.setLabel}>
                  {item.exercise.isCardio
                    ? ""
                    : `Set ${setIndex + 1}`}
                </Text>
                {!item.exercise.isBodyweight && (
                  <>
                    <TextInput
                      style={styles.setInput}
                      value={set.weight}
                      onChangeText={(value) =>
                        updateSet(
                          exerciseIndex,
                          setIndex,
                          "weight",
                          value,
                        )
                      }
                      placeholder={
                        item.exercise.isCardio ? "km" : "kg"
                      }
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                    />
                    <Text style={styles.setDivider}>x</Text>
                  </>
                )}
                <TextInput
                  style={[
                    styles.setInput,
                    item.exercise.isBodyweight &&
                      styles.setInputFull,
                  ]}
                  value={set.reps}
                  onChangeText={(value) =>
                    updateSet(
                      exerciseIndex,
                      setIndex,
                      "reps",
                      value,
                    )
                  }
                  placeholder={
                    item.exercise.isCardio ? t.time : t.reps
                  }
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="numeric"
                />
                {item.sets.length > 1 && (
                  <TouchableOpacity
                    onPress={() =>
                      removeSet(exerciseIndex, setIndex)
                    }
                  >
                    <Ionicons
                      name="close-circle"
                      size={24}
                      color="#CF6679"
                    />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            {/* Set Ekle Butonu - Kardiyo için gizle */}
            {!item.exercise.isCardio && (
              <TouchableOpacity
                style={styles.addSetButton}
                onPress={() => addSet(exerciseIndex)}
              >
                <Ionicons
                  name="add"
                  size={20}
                  color={colors.secondary}
                />
                <Text
                  style={[
                    styles.addSetText,
                    { color: colors.secondary },
                  ]}
                >
                  {t.addSet}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Egzersiz Ekle Butonu */}
        <TouchableOpacity
          style={[
            styles.addExerciseButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.primary,
            },
          ]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons
            name="add-circle"
            size={24}
            color={colors.primary}
          />
          <Text
            style={[
              styles.addExerciseText,
              { color: colors.text },
            ]}
          >
            {t.addExercise}
          </Text>
        </TouchableOpacity>

        {/* Bitir Butonu */}
        {selectedExercises.length > 0 && (
          <TouchableOpacity
            style={[
              styles.finishButton,
              { backgroundColor: colors.primary },
            ]}
            onPress={finishWorkout}
          >
            <Ionicons
              name="checkmark-circle"
              size={24}
              color="#fff"
            />
            <Text style={styles.finishButtonText}>
              {t.finishWorkout}
            </Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Egzersiz Seçme Modal */}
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
                {t.selectExercise}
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

            {/* Arama */}
            <View
              style={[
                styles.searchContainer,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="search"
                size={20}
                color={colors.textSecondary}
              />
              <TextInput
                style={[
                  styles.searchInput,
                  { color: colors.text },
                ]}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={t.searchExercise}
                placeholderTextColor={colors.textTertiary}
              />
            </View>

            {/* Egzersiz Listesi */}
            <FlatList
              data={filteredExercises}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.exerciseItem,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => addExercise(item)}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={24}
                    color={colors.primary}
                  />
                  <View style={styles.exerciseItemInfo}>
                    <Text
                      style={[
                        styles.exerciseItemName,
                        { color: colors.text },
                      ]}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[
                        styles.exerciseItemCategory,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {item.category}
                    </Text>
                  </View>
                  <Ionicons
                    name="add-circle-outline"
                    size={24}
                    color={colors.secondary}
                  />
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
            />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#1F1F1F",
    borderBottomWidth: 1,
    borderBottomColor: "#2A2A2A",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  titleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  workoutNameInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: "bold",
    padding: 8,
  },
  editIcon: {
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  exerciseCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  exerciseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  exerciseInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  exerciseTitleContainer: {
    marginLeft: 12,
  },
  exerciseName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  exerciseCategory: {
    fontSize: 14,
    marginTop: 2,
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 8,
  },
  setLabel: {
    fontSize: 14,
    width: 50,
  },
  setInput: {
    flex: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    borderWidth: 1,
  },
  setInputFull: {
    flex: 2,
  },
  setDivider: {
    fontSize: 18,
    fontWeight: "bold",
  },
  addSetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 6,
  },
  addSetText: {
    fontSize: 14,
    fontWeight: "600",
  },
  addExerciseButton: {
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  addExerciseText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  finishButton: {
    borderRadius: 12,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 16,
  },
  finishButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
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
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  exerciseItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  exerciseItemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  exerciseItemName: {
    fontSize: 16,
    fontWeight: "600",
  },
  exerciseItemCategory: {
    fontSize: 14,
    marginTop: 2,
  },
});
