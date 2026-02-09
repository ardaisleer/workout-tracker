import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Workout } from "@/types";

interface WorkoutCardProps {
  workout: Workout;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  secondaryTextColor: string;
  primaryColor: string;
  secondaryColor: string;
  errorColor: string;
  onPress: () => void;
  onDelete: () => void;
}

export default function WorkoutCard({
  workout,
  backgroundColor,
  borderColor,
  textColor,
  secondaryTextColor,
  primaryColor,
  secondaryColor,
  errorColor,
  onPress,
  onDelete,
}: WorkoutCardProps) {
  return (
    <TouchableOpacity
      style={[
        styles.workoutCard,
        {
          backgroundColor,
          borderColor,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.workoutHeader}>
        <View style={styles.workoutInfo}>
          <Text style={[styles.workoutName, { color: textColor }]}>
            {workout.name}
          </Text>
        </View>
        <TouchableOpacity onPress={onDelete} style={styles.deleteButton}>
          <Ionicons name="trash-outline" size={20} color={errorColor} />
        </TouchableOpacity>
      </View>
      <View style={styles.workoutStats}>
        <View style={styles.stat}>
          <Ionicons name="barbell" size={16} color={primaryColor} />
          <Text style={[styles.statText, { color: secondaryTextColor }]}>
            {workout.exercises.length} Egzersiz
          </Text>
        </View>
        <View style={styles.stat}>
          <Ionicons name="flash" size={16} color={secondaryColor} />
          <Text style={[styles.statText, { color: secondaryTextColor }]}>
            {workout.exercises.reduce((total, ex) => total + ex.sets.length, 0)} Set
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  workoutCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  workoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  workoutInfo: {
    flex: 1,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: "bold",
  },
  deleteButton: {
    padding: 8,
  },
  workoutStats: {
    flexDirection: "row",
    gap: 16,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statText: {
    fontSize: 14,
  },
});
