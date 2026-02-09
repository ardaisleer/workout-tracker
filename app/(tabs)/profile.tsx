import { usePreferences } from "@/context/PreferencesContext";
import { useWorkouts } from "@/context/WorkoutContext";
import StatCard from "@/components/StatCard";
import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const {
    workouts,
    userProfile,
    updateUserProfile,
    clearUserProfile,
  } = useWorkouts();
  const { colors, theme, t } = usePreferences();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(
    userProfile.name,
  );

  // İstatistikleri hesapla (Unique günler)
  const stats = useMemo(() => {
    const completedWorkouts = workouts.filter(
      (w) => w.date && !w.isTemplate,
    );

    // Tüm unique günleri say
    const uniqueDates = new Set(
      completedWorkouts.map((w) => w.date),
    );
    const totalCount = uniqueDates.size;

    // Bu ayki antrenmanları hesapla
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthWorkouts = completedWorkouts.filter(
      (w) => {
        if (!w.date) return false;
        const workoutDate = new Date(w.date);
        return (
          workoutDate.getMonth() === currentMonth &&
          workoutDate.getFullYear() === currentYear
        );
      },
    );

    // Bu aydaki unique günleri say
    const thisMonthUniqueDates = new Set(
      thisMonthWorkouts.map((w) => w.date),
    );
    const thisMonthCount = thisMonthUniqueDates.size;

    return {
      total: totalCount,
      thisMonth: thisMonthCount,
    };
  }, [workouts]);

  // BMI hesapla
  const bmiData = useMemo(() => {
    const weight = parseFloat(userProfile.weight);
    const height = parseFloat(userProfile.height);

    if (!weight || !height || height === 0) {
      return { bmi: 0, status: "-", color: "#888" };
    }

    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

    let status = "";
    let color = "";

    if (bmi < 18.5) {
      status = "Zayıf";
      color = "#4facfe";
    } else if (bmi < 25) {
      status = "Normal";
      color = "#43e97b";
    } else if (bmi < 30) {
      status = "Kilolu";
      color = "#f093fb";
    } else {
      status = "Obez";
      color = "#f5576c";
    }

    return { bmi: bmi.toFixed(1), status, color };
  }, [userProfile.weight, userProfile.height]);

  const handleNameSave = () => {
    updateUserProfile({ name: tempName });
    setIsEditingName(false);
  };

  const handleClearUserProfile = () => {
    Alert.alert(t.resetBodyData, t.resetConfirm, [
      { text: t.cancel, style: "cancel" },
      {
        text: t.reset,
        style: "destructive",
        onPress: async () => {
          await clearUserProfile();
          Alert.alert(t.resetBodyData, t.resetSuccess);
        },
      },
    ]);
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
        {/* Profil Header */}
        <View style={styles.profileHeader}>
          {isEditingName ? (
            <View style={styles.nameEditContainer}>
              <TextInput
                style={[
                  styles.nameInput,
                  {
                    color:
                      theme === "dark" ? "#FFF" : "#000",
                    borderBottomColor:
                      theme === "dark"
                        ? "#BB86FC"
                        : "#6200EE",
                  },
                ]}
                value={tempName}
                onChangeText={setTempName}
                onBlur={handleNameSave}
                onSubmitEditing={handleNameSave}
                autoFocus
                placeholder="Kullanıcı Adı"
                placeholderTextColor={
                  theme === "dark" ? "#666" : "#999"
                }
              />
            </View>
          ) : (
            <TouchableOpacity
              style={styles.nameContainer}
              onPress={() => {
                setTempName(userProfile.name);
                setIsEditingName(true);
              }}
            >
              <Text
                style={[
                  styles.userName,
                  {
                    color:
                      theme === "dark"
                        ? "#FFFFFF"
                        : "#000000",
                  },
                ]}
              >
                {userProfile.name}
              </Text>
              <Ionicons
                name="pencil"
                size={20}
                color={
                  theme === "dark" ? "#FFFFFF" : "#000000"
                }
                style={{ marginLeft: 8 }}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* İstatistik Kartları */}
        <View style={styles.statsSection}>
          <StatCard
            icon="barbell"
            iconColor={colors.primary}
            number={stats.total}
            label={t.total}
            backgroundColor={colors.surface}
            borderColor={colors.border}
            textColor={colors.text}
            labelColor={colors.textSecondary}
          />

          <StatCard
            icon="calendar"
            iconColor={colors.secondary}
            number={stats.thisMonth}
            label={t.thisMonth}
            backgroundColor={colors.surface}
            borderColor={colors.border}
            textColor={colors.text}
            labelColor={colors.textSecondary}
          />
        </View>

        {/* Vücut Analizi */}
        <View style={styles.bodyStatsSection}>
          <View style={styles.sectionHeader}>
            <Ionicons
              name="fitness"
              size={24}
              color={colors.primary}
            />
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.text },
              ]}
            >
              {t.bodyAnalysis}
            </Text>
          </View>

          <View
            style={[
              styles.bodyStatsCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  {t.height} (cm)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  value={userProfile.height}
                  onChangeText={(text) => {
                    const numericValue = text.replace(
                      /[^0-9]/g,
                      "",
                    );
                    updateUserProfile({
                      height: numericValue,
                    });
                  }}
                  keyboardType="numeric"
                  placeholder="170"
                  placeholderTextColor={colors.textTertiary}
                  maxLength={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  {t.weight} (kg)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  value={userProfile.weight}
                  onChangeText={(text) => {
                    const numericValue = text.replace(
                      /[^0-9]/g,
                      "",
                    );
                    updateUserProfile({
                      weight: numericValue,
                    });
                  }}
                  keyboardType="numeric"
                  placeholder="70"
                  placeholderTextColor={colors.textTertiary}
                  maxLength={3}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  {t.target} (kg)
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      backgroundColor: colors.background,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  value={userProfile.targetWeight}
                  onChangeText={(text) => {
                    const numericValue = text.replace(
                      /[^0-9]/g,
                      "",
                    );
                    updateUserProfile({
                      targetWeight: numericValue,
                    });
                  }}
                  keyboardType="numeric"
                  placeholder="75"
                  placeholderTextColor={colors.textTertiary}
                  maxLength={3}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text
                  style={[
                    styles.inputLabel,
                    { color: colors.textSecondary },
                  ]}
                >
                  {t.bmi}
                </Text>
                <View
                  style={[
                    styles.bmiContainer,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bmiValue,
                      { color: bmiData.color },
                    ]}
                  >
                    {bmiData.bmi}
                  </Text>
                  <Text
                    style={[
                      styles.bmiStatus,
                      { color: bmiData.color },
                    ]}
                  >
                    {bmiData.status}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <TouchableOpacity
            style={[
              styles.dangerButton,
              {
                backgroundColor:
                  theme === "dark" ? "#2A1515" : "#FFEBEE",
                borderColor:
                  theme === "dark" ? "#5A1515" : "#FFCDD2",
              },
            ]}
            onPress={handleClearUserProfile}
          >
            <Ionicons
              name="refresh"
              size={20}
              color={colors.error}
            />
            <Text
              style={[
                styles.dangerButtonText,
                { color: colors.error },
              ]}
            >
              {t.resetBodyData}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  profileHeader: {
    alignItems: "center",
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  nameContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  userName: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
  },
  editHint: {
    fontSize: 12,
    marginTop: 6,
    textAlign: "center",
  },
  nameEditContainer: {
    width: "80%",
    marginTop: 8,
  },
  nameInput: {
    borderRadius: 12,
    padding: 12,
    fontSize: 20,
    textAlign: "center",
    borderWidth: 2,
  },

  // İstatistik Kartları
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },

  // Vücut Analizi
  bodyStatsSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  bodyStatsCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
  },
  inputRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
    fontWeight: "600",
  },
  input: {
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
  },
  bmiContainer: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  bmiValue: {
    fontSize: 20,
    fontWeight: "bold",
  },
  bmiStatus: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "600",
  },

  // Danger Zone
  dangerZone: {
    paddingHorizontal: 20,
    marginTop: 8,
  },
  dangerButton: {
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
  },
  dangerButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
