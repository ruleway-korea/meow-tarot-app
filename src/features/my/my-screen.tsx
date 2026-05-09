import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { useAuthStore } from "../../stores/auth-store";
import { spacing } from "../../theme";

const copy = {
  en: {
    title: "My",
    guest: "Guest Visitor",
    member: "Mystic Seeker",
    subtitle: "Your profile, saved sessions, and credit shortcuts.",
    login: "Go to Login",
    pricing: "Open Credit Store",
    history: "Open History",
  },
  ko: {
    title: "마이",
    guest: "게스트 방문자",
    member: "미스틱 시커",
    subtitle: "프로필, 저장된 리딩, 크레딧 바로가기를 한곳에 모았어요.",
    login: "로그인하러 가기",
    pricing: "크레딧 스토어 열기",
    history: "기록 보기",
  },
  vi: {
    title: "Tai khoan",
    guest: "Khach",
    member: "Nguoi tim kiem huy bi",
    subtitle: "Ho so, lich su da luu va loi tat credit.",
    login: "Mo dang nhap",
    pricing: "Mo cua hang credit",
    history: "Mo lich su",
  },
} as const;

export function MyScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const user = useAuthStore((state) => state.user);
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const email = typeof user?.email === "string" ? user.email : null;

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{screenCopy.title}</Badge>
        <Heading level={1}>{screenCopy.title}</Heading>
        <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
      </View>

      <Card>
        <LocalizedText muted>{email ?? screenCopy.guest}</LocalizedText>
        <Heading level={3}>{user ? screenCopy.member : screenCopy.guest}</Heading>
      </Card>

      {!user ? <Button onPress={() => router.push("/auth/login")}>{screenCopy.login}</Button> : null}

      <Button variant="secondary" onPress={() => router.push("/pricing")}>
        {screenCopy.pricing}
      </Button>
      <Button variant="ghost" onPress={() => router.push("/history/history-1")}>
        {screenCopy.history}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["2xl"],
  },
  header: {
    gap: spacing.sm,
  },
});

export default MyScreen;
