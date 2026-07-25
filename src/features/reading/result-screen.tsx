import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { buildOrientationPayload } from "../../lib/reading/card-orientation";
import { resolveChatIdentifier } from "../../lib/reading/identifier";
import { aiApi } from "../../services/ai-api";
import { historyService } from "../../services/history-service";
import { useAuthStore } from "../../stores/auth-store";
import { useReadingStore } from "../../stores/reading-store";
import { useYearlyReadingStore } from "../../stores/yearly-reading-store";
import type { MonthData, MonthReading } from "../../types/reading";
import { colors, radius, spacing } from "../../theme";

import { getCardImageSource } from "./card-assets";
import { FortuneTimelineView } from "./fortune-timeline-view";
import { getBackToChatLabel, getCardOrientationLabel, getReadingDeckTitle } from "./reading-copy";
import {
  buildConversation,
  buildResultSummary,
  getThemeIcon,
  getThemeLabel,
  resolveSelectedCards,
} from "./reading-utils";
import { buildMonthDataList } from "./yearly-utils";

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
  const locale = getCurrentLocale();
  const user = useAuthStore((s) => s.user);
  const themeId = useReadingStore((state) => state.themeId);
  const spread = useReadingStore((state) => state.spread);
  const question = useReadingStore((state) => state.question);
  const selectedCardIds = useReadingStore((state) => state.selectedCardIds);
  const chatMessages = useReadingStore((state) => state.chatMessages);
  const resultSummary = useReadingStore((state) => state.resultSummary);
  const setResultSummary = useReadingStore((state) => state.setResultSummary);
  const resetReading = useReadingStore((state) => state.resetReading);
  const yearlyReadings = useYearlyReadingStore((state) => state.readings);

  const [isGenerating, setIsGenerating] = useState(false);
  const hasSavedRef = useRef(false);

  const isYearlyFlow = spread === "yearly" || spread === "monthly-select";

  const fallbackYearlyReadings = useMemo(() => {
    if (Object.keys(yearlyReadings).length > 0) return yearlyReadings;

    const monthList = buildMonthDataList();
    const cards = resolveSelectedCards(selectedCardIds, themeId, question, spread);
    const map: Record<string, MonthReading> = {};

    cards.forEach((card, index) => {
      const month = monthList[index];
      if (!month) return;
      map[month.id] = {
        monthId: month.id,
        status: "done",
        card: {
          name: card.name,
          image: card.imageUrl,
          imageUrl: card.imageUrl,
          category: card.category,
          number: card.number,
        },
        isReversed: card.isReversed,
        interpretation: card.meaning,
      };
    });

    return map;
  }, [question, selectedCardIds, spread, themeId, yearlyReadings]);

  const yearlyMonths = useMemo<MonthData[]>(() => {
    const monthList = buildMonthDataList();
    const ids = Object.keys(fallbackYearlyReadings);
    if (ids.length === 0) return monthList;

    return ids
      .sort()
      .map((id) => monthList.find((month) => month.id === id) ?? {
        id,
        month: parseInt(id.split("-")[1], 10) - 1,
        year: parseInt(id.split("-")[0], 10),
        label: "",
        status: fallbackYearlyReadings[id]?.status ?? "done",
      });
  }, [fallbackYearlyReadings]);

  const selectedCards = useMemo(
    () => resolveSelectedCards(selectedCardIds, themeId, question, spread),
    [question, selectedCardIds, spread, themeId],
  );

  const summary = resultSummary || buildResultSummary(themeId, question, selectedCards, spread);
  const messages = chatMessages.length > 0 ? chatMessages : buildConversation(themeId, question, spread, selectedCards);

  useEffect(() => {
    if (isYearlyFlow || resultSummary || selectedCards.length === 0) return;

    let cancelled = false;

    async function generateInterpretation() {
      if (!aiApi.isConfigured()) return;

      setIsGenerating(true);
      try {
        const userContext = question.trim() || t("Result.default_question");
        const cardsPayload = selectedCards.map((card) => ({
          key: card.imageUrl,
          name: card.name,
          ...buildOrientationPayload(!!card.isReversed),
        }));

        let accumulated = "";
        await aiApi.streamCounselingResult(
          {
            userContext,
            cardSelection: {
              type: selectedCards.length === 1 ? "single" : "triple",
              cards: cardsPayload,
            },
            locale,
          },
          (chunk) => {
            if (cancelled) return;
            accumulated += chunk.text;
            setResultSummary(accumulated);
          },
        );

        if (cancelled || !accumulated) return;

        setResultSummary(accumulated);

        if (!hasSavedRef.current) {
          hasSavedRef.current = true;
          const chatId = await resolveChatIdentifier(user);
          await historyService.saveReading({
            userId: chatId.user_id ?? null,
            guestId: chatId.guest_id ?? null,
            question: userContext,
            theme: getThemeLabel(themeId),
            readingType: "theme",
            cards: selectedCards.map((card) => ({
              name: card.name,
              image: card.imageUrl,
              imageUrl: card.imageUrl,
              category: card.category,
              number: card.number,
              isReversed: card.isReversed,
            })),
            interpretationSummary: accumulated,
          });
        }
      } catch (error) {
        if (!cancelled && __DEV__) {
          console.warn("AI interpretation failed:", error);
        }
      } finally {
        if (!cancelled) setIsGenerating(false);
      }
    }

    generateInterpretation();
    return () => {
      cancelled = true;
    };
  }, [isYearlyFlow, resultSummary, selectedCards, question, themeId, locale, user, setResultSummary]);

  const handleRestart = () => {
    resetReading();
    useYearlyReadingStore.getState().reset();
    router.replace(spread === "yearly" || spread === "monthly-select" ? "/reading/yearly" : "/reading/theme");
  };

  if (isYearlyFlow) {
    return (
      <Screen contentStyle={styles.screen}>
        <View style={styles.headerBlock}>
          <Heading level={1} style={styles.title}>
            {t("Result.yearly_monthly_title", "Yearly / Monthly Reading")}
          </Heading>
          <LocalizedText muted style={styles.subtitle}>
            {getReadingDeckTitle(spread)}
          </LocalizedText>
        </View>

        <ScrollView contentContainerStyle={styles.cardStack} showsVerticalScrollIndicator={false}>
          <FortuneTimelineView months={yearlyMonths} readings={fallbackYearlyReadings} isInteractive={false} />
        </ScrollView>

        <View style={styles.actionsRow}>
          <Button onPress={handleRestart} style={styles.primaryAction}>
            {t("Yearly.return_home", t("Result.go_home", "Go Home"))}
          </Button>
        </View>
      </Screen>
    );
  }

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
        {isGenerating && !resultSummary ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.accent} />
            <LocalizedText muted style={styles.loadingText}>
              {t("Result.ai_preparing", "미오가 카드를 해석하고 있어요...")}
            </LocalizedText>
          </View>
        ) : (
          <LocalizedText style={styles.summaryText}>{summary}</LocalizedText>
        )}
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
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  loadingText: {
    fontSize: 14,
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
