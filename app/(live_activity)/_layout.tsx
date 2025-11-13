import { Stack } from "expo-router";

export default function LiveActivityLayout() {
return (
    <Stack
    screenOptions={{
        headerShown: false,
        gestureEnabled: false,
    }}
    />
 );
}
