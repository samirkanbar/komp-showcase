import { Stack } from "expo-router";
import { UserProvider } from "./contexts/UserContext";
import { ActivityProvider } from "./contexts/ActivityContext";
import LiveActivity from "./live-activity-flow/LiveActivity";
import { LiveActivityProvider } from "./contexts/LiveActivityContext";
import { SportProvider } from "./contexts/SportsContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function RootLayout() {
  return (
    <UserProvider>
      <ActivityProvider>
        <LiveActivityProvider>
          <SportProvider>
            <Stack screenOptions={{ headerShown: false }} >
              <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
              <Stack.Screen name="(auth)" options={{ gestureEnabled: false }} />
              <Stack.Screen name="(live_activity)" options={{ gestureEnabled: false }} />
            </Stack>
          </SportProvider>
        </LiveActivityProvider>
      </ActivityProvider>
    </UserProvider>
  );
}
