import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="reading" options={{ title: "Reading" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="my" options={{ title: "My" }} />
    </Tabs>
  );
}
