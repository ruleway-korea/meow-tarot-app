import { useEffect, useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { useHistoryStore } from "../../stores/history-store";
import { spacing } from "../../theme";

const copy = {
  en: {
    missing: "This history record could not be found.",
    summary: "Summary",
  },
  ko: {
    missing: "이 기록을 찾을 수 없어요.",
    summary: "요약",
  },
  vi: {
    missing: "Khong tim thay ban ghi nay.",
    summary: "Tom tat",
  },
} as const;

export function HistoryDetailScreen() {
  const params = useLocalSearchParams<{ sessionId?: string }>();
  const locale = getCurrentLocale();
  const hydrateSeedHistory = useHistoryStore((state) => state.hydrateSeedHistory);
  const selectHistoryItem = useHistoryStore((state) => state.selectHistoryItem);
  const getHistoryItemById = useHistoryStore((state) => state.getHistoryItemById);
  const sessionId = typeof params.sessionId === "string" ? params.sessionId : "";
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);

  useEffect(() => {
    hydrateSeedHistory();
    if (sessionId) {
      selectHistoryItem(sessionId);
    }
  }, [hydrateSeedHistory, selectHistoryItem, sessionId]);

  const item = sessionId ? getHistoryItemById(sessionId) : null;

  if (!item) {
    return (
      <Screen>
        <Card>
          <LocalizedText>{screenCopy.missing}</LocalizedText>
        </Card>
      </Screen>
    );
  }

  const data = item.data as { summary?: string; cards?: Array<{ name_en?: string; name_kr?: string; name_vn?: string }> };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{item.type.toUpperCase()}</Badge>
        <Heading level={1}>{item.title}</Heading>
        <LocalizedText muted>{item.subtitle}</LocalizedText>
      </View>

      <Card>
        <LocalizedText muted>{screenCopy.summary}</LocalizedText>
        <LocalizedText>{data.summary ?? item.subtitle}</LocalizedText>
      </Card>

      {data.cards?.length ? (
        <ScrollView contentContainerStyle={styles.cards} showsVerticalScrollIndicator={false}>
          {data.cards.map((card, index) => (
            <Card key={`${item.id}-${index}`}>
              <LocalizedText muted>{index + 1}</LocalizedText>
              <LocalizedText>{card.name_kr || card.name_en || card.name_vn}</LocalizedText>
            </Card>
          ))}
        </ScrollView>
      ) : null}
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
  cards: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
});

export default HistoryDetailScreen;
