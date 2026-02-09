import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

interface StatCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  number: number;
  label: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  labelColor: string;
}

export default function StatCard({
  icon,
  iconColor,
  number,
  label,
  backgroundColor,
  borderColor,
  textColor,
  labelColor,
}: StatCardProps) {
  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor,
          borderColor,
        },
      ]}
    >
      <Ionicons name={icon} size={24} color={iconColor} />
      <Text style={[styles.statNumber, { color: textColor }]}>
        {number}
      </Text>
      <Text style={[styles.statLabel, { color: labelColor }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 12,
  },
  statLabel: {
    fontSize: 14,
    marginTop: 8,
  },
});
