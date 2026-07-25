import { useEffect, useMemo } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { MarkdownViewer } from "../../components/markdown-viewer";
import { Badge } from "../../components/primitives/badge";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { useHistoryStore } from "../../stores/history-store";
import { colors, radius, spacing } from "../../theme";
import { getCardImageSource } from "../reading/card-assets";

const copy = {
  en: {
    missing: "This history record could not be found.",
    summary: "Summary",
    upright: "Upright",
    reversed: "Reversed",
    interpretation: "Interpretation",
  },
  ko: {
    missing: "이 기록을 찾을 수 없어요.",
    summary: "요약",
    upright: "정방향",
    reversed: "역방향",
    interpretation: "해석",
  },
  vi: {
    missing: "Khong tim thay ban ghi nay.",
    summary: "Tom tat",
    upright: "Chieu xuoi",
    reversed: "Nguoc chieu",
    interpretation: "Giai thich",
  },
} as const;

type HistoryCard = {
  name?: string;
  name_en?: string;
  name_kr?: string;
  name_vn?: string;
  image_url?: string;
  imageUrl?: string;
  card_image?: string;
  isReversed?: boolean;
  interpretation?: string;
};

function getCardName(card: HistoryCard, locale: string): string {
  if (locale === 'ko') return card.name_kr || card.name || card.name_en || '';
  if (locale === 'vi') return card.name_vn || card.name || card.name_en || '';
  return card.name_en || card.name || '';
}

function getCardImageUrl(card: HistoryCard): string | null {
  return card.image_url || card.imageUrl || card.card_image || null;
}

export function HistoryDetailScreen() {
  const params = useLocalSearchParams<{ sessionId?: string }>();
  const locale = getCurrentLocale();
  const selectHistoryItem = useHistoryStore((state) => state.selectHistoryItem);
  const getHistoryItemById = useHistoryStore((state) => state.getHistoryItemById);
  const sessionId = typeof params.sessionId === "string" ? params.sessionId : "";
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);

  useEffect(() => {
    if (sessionId) {
      selectHistoryItem(sessionId);
    }
  }, [selectHistoryItem, sessionId]);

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

  const data = item.data as { summary?: string; cards?: HistoryCard[] };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{item.type.toUpperCase()}</Badge>
        <Heading level={1}>{item.title}</Heading>
        <LocalizedText muted>{item.subtitle}</LocalizedText>
      </View>

      <Card>
        <LocalizedText muted>{screenCopy.summary}</LocalizedText>
        <MarkdownViewer content={data.summary ?? item.subtitle ?? ''} />
      </Card>

      {data.cards?.length ? (
        <ScrollView contentContainerStyle={styles.cards} showsVerticalScrollIndicator={false}>
          {data.cards.map((card, index) => {
            const imageUrl = getCardImageUrl(card);
            const isReversed = card.isReversed ?? false;
            return (
              <Card key={`${item.id}-${index}`} contentStyle={styles.cardContent}>
                <View style={styles.cardRow}>
                  {imageUrl ? (
                    <Image
                      source={getCardImageSource(imageUrl)}
                      style={[styles.cardThumb, isReversed && styles.cardThumbReversed]}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.cardThumb, styles.cardThumbFallback]} />
                  )}
                  <View style={styles.cardInfo}>
                    <LocalizedText muted style={styles.cardIndex}>{index + 1}</LocalizedText>
                    <LocalizedText style={styles.cardName}>{getCardName(card, locale)}</LocalizedText>
                    <View style={[styles.orientationBadge, isReversed ? styles.orientationReversed : styles.orientationUpright]}>
                      <LocalizedText style={[styles.orientationText, isReversed ? styles.orientationTextReversed : styles.orientationTextUpright]}>
                        {isReversed ? screenCopy.reversed : screenCopy.upright}
                      </LocalizedText>
                    </View>
                  </View>
                </View>
                {card.interpretation ? (
                  <View style={styles.interpretationBlock}>
                    <LocalizedText muted style={styles.interpretationLabel}>{screenCopy.interpretation}</LocalizedText>
                    <LocalizedText style={styles.interpretationText}>{card.interpretation}</LocalizedText>
                  </View>
                ) : null}
              </Card>
            );
          })}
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
  cardContent: {
    gap: spacing.sm,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  cardThumb: {
    width: 72,
    height: 105,
    borderRadius: 6,
    overflow: "hidden",
  },
  cardThumbReversed: {
    transform: [{ rotate: "180deg" }],
  },
  cardThumbFallback: {
    backgroundColor: "rgba(30,24,44,0.9)",
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  cardIndex: {
    fontSize: 11,
  },
  cardName: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  orientationBadge: {
    alignSelf: "flex-start",
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  orientationUpright: {
    backgroundColor: "rgba(212,175,55,0.12)",
    borderColor: "rgba(212,175,55,0.4)",
  },
  orientationReversed: {
    backgroundColor: "rgba(123,94,167,0.12)",
    borderColor: "rgba(123,94,167,0.4)",
  },
  orientationText: {
    fontSize: 10,
    fontWeight: "700",
  },
  orientationTextUpright: {
    color: colors.accent,
  },
  orientationTextReversed: {
    color: "#7b5ea7",
  },
  interpretationBlock: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  interpretationLabel: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  interpretationText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.mutedText,
  },
});

export default HistoryDetailScreen;
