import { PreferencesProvider } from "@/context/PreferencesContext";
import { WorkoutProvider } from "@/context/WorkoutContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <PreferencesProvider>
      <WorkoutProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: "#1a1a2e",
            },
            headerTintColor: "#fff",
            headerTitleStyle: {
              fontWeight: "bold",
            },
          }}
        >
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="workout-logger"
            options={{
              title: "Antrenman Kaydı",
              headerShown: false,
            }}
          />
        </Stack>
      </WorkoutProvider>
    </PreferencesProvider>
  );
}
