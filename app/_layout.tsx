import { Stack } from "expo-router/stack";
import { I18nProvider } from "../src/lib/i18n";

export default function RootLayout() {
  return (
    <I18nProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ title: "Login" }} />
        <Stack.Screen name="auth/signup" options={{ title: "Signup" }} />
        <Stack.Screen name="reading/theme" options={{ title: "Reading Theme" }} />
        <Stack.Screen name="reading/select" options={{ title: "Reading Select" }} />
        <Stack.Screen name="reading/chat" options={{ title: "Reading Chat" }} />
        <Stack.Screen name="reading/result" options={{ title: "Reading Result" }} />
        <Stack.Screen name="pricing/index" options={{ title: "Pricing" }} />
        <Stack.Screen name="history/[sessionId]" options={{ title: "History Detail" }} />
        <Stack.Screen name="talisman/index" options={{ title: "Talisman" }} />
        <Stack.Screen name="encyclopedia/index" options={{ title: "Encyclopedia" }} />
        <Stack.Screen name="legal/terms" options={{ title: "Terms" }} />
        <Stack.Screen name="legal/privacy" options={{ title: "Privacy" }} />
      </Stack>
    </I18nProvider>
  );
}
