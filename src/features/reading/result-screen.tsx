import { useMemo } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { t } from "../../lib/i18n/runtime";
import { useReadingStore } from "../../stores/reading-store";
import { colors, radius, spacing } from "../../theme";

import { getCardImageSource } from "./card-assets";
import { getBackToChatLabel, getCardOrientationLabel, getReadingDeckTitle } from "./reading-copy";
import {
  buildConversation,
  buildResultSummary,
  getThemeIcon,
  getThemeLabel,
  resolveSelectedCards,
} from "./reading-utils";

function ReadingCardPanel({
  imageUrl,
  name,
  positionLabel,
  isReversed,
  category,
  number,
  keywords,
  meaning,
}: {
  imageUrl: string;
  name: string;
  positionLabel: string;
  isReversed: boolean;
  category: string;
  number: number;
  keywords: string[];
  meaning: string;
}) {
  return (
    <Card style={styles.cardPanel} contentStyle={styles.cardPanelContent}>
      <View style={styles.cardPanelRow}>
        <Image source={getCardImageSource(imageUrl)} style={styles.cardImage} />
        <View style={styles.cardDetails}>
          <Badge tone="accent" style={styles.cardBadge}>
            {positionLabel}
          </Badge>
          <Heading level={3} style={styles.cardTitle}>
            {name}
          </Heading>
          <LocalizedText muted style={styles.cardMeta}>
            {category} · #{String(number).padStart(2, "0")}
          </LocalizedText>
          <LocalizedText style={styles.cardStatus}>{getCardOrientationLabel(isReversed)}</LocalizedText>
        </View>
      </View>

      <View style={styles.keywordRow}>
        {keywords.slice(0, 4).map((keyword) => (
          <View key={keyword} style={styles.keywordPill}>
            <LocalizedText style={styles.keywordText}>{keyword}</LocalizedText>
          </View>
        ))}
      </View>

      <LocalizedText muted style={styles.meaning}>
        {meaning}
      </LocalizedText>
    </Card>
  );
}

export function ReadingResultScreen() {
  const router = useRouter();
  const themeId = useReadingStore((state) => state.themeId);
  const spread = useReadingStore((state) => state.spread);
  const question = useReadingStore((state) => state.question);
  const selectedCardIds = useReadingStore((state) => state.selectedCardIds);
  const chatMessages = useReadingStore((state) => state.chatMessages);
  const resultSummary = useReadingStore((state) => state.resultSummary);
  const resetReading = useReadingStore((state) => state.resetReading);

  const selectedCards = useMemo(
    () => resolveSelectedCards(selectedCardIds, themeId, question, spread),
    [question, selectedCardIds, spread, themeId],
  );

  const summary = resultSummary || buildResultSummary(themeId, question, selectedCards, spread);
  const messages = chatMessages.length > 0 ? chatMessages : buildConversation(themeId, question, spread, selectedCards);

  const handleRestart = () => {
    resetReading();
    router.replace("/reading/theme");
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.headerBlock}>
        <Badge tone="accent" style={styles.badge}>
          {getThemeIcon(themeId)} {getThemeLabel(themeId)}
        </Badge>
        <Heading level={1} style={styles.title}>
          {t("Result.meo_wisdom")}
        </Heading>
        <LocalizedText muted style={styles.subtitle}>
          {question || t("Result.default_question")}
        </LocalizedText>
      </View>

      <Card style={styles.summaryCard} contentStyle={styles.summaryCardContent}>
        <LocalizedText muted style={styles.sectionLabel}>
          {getReadingDeckTitle(spread)}
        </LocalizedText>
        <LocalizedText style={styles.summaryText}>{summary}</LocalizedText>
      </Card>

      <ScrollView contentContainerStyle={styles.cardStack} showsVerticalScrollIndicator={false}>
        {selectedCards.map((card) => (
          <ReadingCardPanel
            key={card.cardId}
            imageUrl={card.imageUrl}
            name={card.name}
            positionLabel={card.positionLabel}
            isReversed={card.isReversed}
            category={card.category}
            number={card.number}
            keywords={card.keywords}
            meaning={card.meaning}
          />
        ))}
      </ScrollView>

      <Card style={styles.chatCard} contentStyle={styles.chatCardContent}>
        <LocalizedText muted style={styles.sectionLabel}>
          {t("Chat.interpreting")}
        </LocalizedText>
        {messages.slice(-3).map((message) => (
          <LocalizedText
            key={message.id}
            style={[styles.chatLine, message.role === "user" ? styles.chatUser : styles.chatAssistant]}
          >
            {message.content}
          </LocalizedText>
        ))}
      </Card>

      <View style={styles.actionsRow}>
        <Button variant="secondary" onPress={() => router.push("/reading/chat")} style={styles.secondaryAction}>
          {getBackToChatLabel()}
        </Button>
        <Button onPress={handleRestart} style={styles.primaryAction}>
          {t("Result.go_home")}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
    paddingTop: spacing["2xl"],
  },
  headerBlock: {
    gap: spacing.sm,
  },
  badge: {
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
  },
  subtitle: {
    color: colors.mutedText,
  },
  summaryCard: {
    backgroundColor: colors.surfaceAlt,
  },
  summaryCardContent: {
    gap: spacing.sm,
  },
  sectionLabel: {
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontSize: 11,
    lineHeight: 14,
  },
  summaryText: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.text,
  },
  cardStack: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  cardPanel: {
    backgroundColor: colors.surfaceMuted,
  },
  cardPanelContent: {
    gap: spacing.sm,
  },
  cardPanelRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  cardImage: {
    width: 118,
    height: 174,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundElevated,
  },
  cardDetails: {
    flex: 1,
    gap: spacing.xs,
  },
  cardBadge: {
    alignSelf: "flex-start",
  },
  cardTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  cardMeta: {
    fontSize: 12,
    lineHeight: 16,
  },
  cardStatus: {
    color: colors.accent,
    fontSize: 12,
    lineHeight: 16,
  },
  keywordRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  keywordPill: {
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    backgroundColor: colors.backgroundElevated,
  },
  keywordText: {
    fontSize: 11,
    lineHeight: 14,
    color: colors.accent,
  },
  meaning: {
    fontSize: 13,
    lineHeight: 19,
  },
  chatCard: {
    backgroundColor: colors.surfaceAlt,
  },
  chatCardContent: {
    gap: spacing.sm,
  },
  chatLine: {
    fontSize: 13,
    lineHeight: 19,
  },
  chatUser: {
    color: colors.text,
  },
  chatAssistant: {
    color: colors.mutedText,
  },
  actionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  secondaryAction: {
    flex: 1,
  },
  primaryAction: {
    flex: 1,
  },
});

export default ReadingResultScreen;
