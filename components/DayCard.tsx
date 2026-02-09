import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { DayData, Workout } from "@/types";

interface DayCardProps {
  day: DayData;
  workouts: Workout[];
  isToday: boolean;
  onPress: () => void;
  colors: {
    surface: string;
    border: string;
    text: string;
    textSecondary: string;
    primary: string;
    secondary: string;
  };
  todayCardStyle?: any;
  todayTextStyle?: any;
}

export default function DayCard({
  day,
  workouts,
  isToday,
  onPress,
  colors,
  todayCardStyle,
  todayTextStyle,
}: DayCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.dayCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        isToday && todayCardStyle,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.dayLeftContent}>
        <Text
          style={[
            styles.dayFullName,
            { color: colors.text },
            isToday && todayTextStyle,
          ]}
        >
          {day.dayFullName}
        </Text>
        <Text style={[styles.dayFullDate, { color: colors.textSecondary }]}>
          {day.fullDate}
        </Text>
      </View>

      <View style={styles.dayRightContent}>
        {isToday && (
          <View
            style={[
              styles.todayDot,
              {
                backgroundColor: colors.primary,
              },
            ]}
          />
        )}
        {workouts.length > 0 && (
          <View style={styles.workoutsListRight}>
            {workouts.map((workout) => (
              <View key={workout.id} style={styles.workoutRowRight}>
                <Text
                  style={[
                    styles.workoutNameSmall,
                    { color: colors.secondary },
                  ]}
                >
                  {workout.name}
                </Text>
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={colors.secondary}
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  dayCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    minHeight: 70,
  },
  dayLeftContent: {
    flex: 1,
  },
  dayFullName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  dayFullDate: {
    fontSize: 13,
  },
  dayRightContent: {
    alignItems: "flex-end",
    gap: 8,
  },
  todayDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  workoutsListRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  workoutRowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  workoutNameSmall: {
    fontSize: 14,
    fontWeight: "600",
  },
});
