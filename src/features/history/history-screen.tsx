import { useEffect, useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { useHistoryStore } from "../../stores/history-store";
import { colors, spacing, typography } from "../../theme";

const copy = {
  en: {
    title: "Your Journey",
    subtitle: "Saved tarot conversations, yearly forecasts, and talismans.",
    open: "Open Session",
    empty: "No saved history yet.",
  },
  ko: {
    title: "나의 여정",
    subtitle: "저장된 타로 상담, 연간 운세, 부적 기록을 모아봤어요.",
    open: "기록 열기",
    empty: "아직 저장된 기록이 없어요.",
  },
  vi: {
    title: "Hanh trinh cua ban",
    subtitle: "Luu tru cac buoi trai bai, du bao nam va bua ho menh.",
    open: "Mo ban ghi",
    empty: "Chua co lich su da luu.",
  },
} as const;

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : locale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function HistoryScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const items = useHistoryStore((state) => state.items);
  const hydrateSeedHistory = useHistoryStore((state) => state.hydrateSeedHistory);
  const selectHistoryItem = useHistoryStore((state) => state.selectHistoryItem);
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);

  useEffect(() => {
    hydrateSeedHistory();
  }, [hydrateSeedHistory]);

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{screenCopy.title}</Badge>
        <Heading level={1}>{screenCopy.title}</Heading>
        <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {items.length === 0 ? (
          <Card>
            <LocalizedText>{screenCopy.empty}</LocalizedText>
          </Card>
        ) : (
          items.map((item) => (
            <Card key={item.id} style={styles.itemCard} contentStyle={styles.itemContent}>
              <View style={styles.itemHeader}>
                <Badge tone={item.type === "yearly" ? "accent" : item.type === "talisman" ? "success" : "muted"}>
                  {item.type.toUpperCase()}
                </Badge>
                <LocalizedText muted style={styles.itemDate}>
                  {formatDate(item.createdAt, locale)}
                </LocalizedText>
              </View>
              <Heading level={3} style={styles.itemTitle}>
                {item.title}
              </Heading>
              <LocalizedText muted>{item.subtitle}</LocalizedText>
              <Button
                variant="secondary"
                onPress={() => {
                  selectHistoryItem(item.id);
                  router.push(`/history/${item.id}`);
                }}
              >
                {screenCopy.open}
              </Button>
            </Card>
          ))
        )}
      </ScrollView>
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
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  itemCard: {
    backgroundColor: colors.surfaceAlt,
  },
  itemContent: {
    gap: spacing.sm,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  itemDate: {
    fontFamily: typography.monoFontFamily.default,
  },
  itemTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
});

export default HistoryScreen;
