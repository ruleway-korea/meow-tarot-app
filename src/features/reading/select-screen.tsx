import { useMemo, useState } from "react";
import { Alert, Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { THREE_CARD_COST } from "../../constants/credit-costs";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { creditService } from "../../services/credit-service";
import { useAuthStore } from "../../stores/auth-store";
import { colors, radius, spacing, typography } from "../../theme";
import { useReadingStore } from "../../stores/reading-store";
import type { ReadingSpread } from "../../types/reading";

import { getCardImageSource } from "./card-assets";
import {
  getReadingAutoDrawLabel,
  getReadingCtaLabel,
  getReadingDeckDescription,
  getReadingDeckTitle,
} from "./reading-copy";
import { YearlySelectContent } from "./yearly-select-content";
import { YearlyShuffleView } from "./yearly-shuffle-view";
import {
  buildCandidateCards,
  buildConversation,
  getLocalizedCardName,
  getSelectionCount,
  getPositionLabel,
  getThemeLabel,
  normalizeReadingSpread,
  normalizeThemeId,
  resolveSelectedCards,
} from "./reading-utils";

type SearchParams = {
  theme?: string;
  spread?: string;
  question?: string;
};

function SelectionCard({
  cardId,
  positionLabel,
  name,
  imageUrl,
  selected,
  onPress,
}: {
  cardId: string;
  positionLabel: string;
  name: string;
  imageUrl: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.cardShell, selected && styles.cardShellSelected]}
    >
      <Card style={styles.card} contentStyle={styles.cardContent}>
        <Image source={getCardImageSource(imageUrl)} style={styles.cardImage} />
        <LocalizedText muted style={styles.cardPosition}>
          {positionLabel}
        </LocalizedText>
        <LocalizedText style={styles.cardName}>{name}</LocalizedText>
        <LocalizedText muted style={styles.cardId}>
          {cardId.replace("/images/cards/", "")}
        </LocalizedText>
      </Card>
    </Pressable>
  );
}

export function ReadingSelectScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const user = useAuthStore((s) => s.user);
  const params = useLocalSearchParams<SearchParams>();
  const store = useReadingStore.getState();

  const themeId = normalizeThemeId(params.theme ?? store.themeId);
  const spread = normalizeReadingSpread(params.spread ?? store.spread);
  const question = (params.question ?? store.question).trim();
  const requiredCount = getSelectionCount(spread);

  const candidateCards = useMemo(() => buildCandidateCards(themeId, question, spread, 12), [question, spread, themeId]);
  const [pickedCardIds, setPickedCardIds] = useState<string[]>(() => store.selectedCardIds);
  const [isContinuing, setIsContinuing] = useState(false);

  const pickedCards = useMemo(
    () => resolveSelectedCards(pickedCardIds, themeId, question, spread),
    [pickedCardIds, question, spread, themeId],
  );

  const handleToggleCard = (cardId: string) => {
    setPickedCardIds((current) => {
      if (current.includes(cardId)) {
        return current.filter((value) => value !== cardId);
      }

      if (current.length >= requiredCount) {
        return current;
      }

      return [...current, cardId];
    });
  };

  const handleAutoDraw = () => {
    setPickedCardIds(candidateCards.slice(0, requiredCount).map((card) => card.image_url));
  };

  if (spread === "yearly") {
    return <YearlyShuffleView />;
  }

  if (spread === "monthly-select") {
    return <YearlySelectContent isAutoRevealed={false} />;
  }

  const handleContinue = async () => {
    if (isContinuing) return;
    setIsContinuing(true);

    try {
      if (spread === "triple") {
        const identifier = await resolveCreditIdentifier(user);
        const ok = await creditService.useCredits(identifier, THREE_CARD_COST, "chat");
        if (!ok) {
          Alert.alert(t("Common.error", "Error"), t("Toast.credit_insufficient", "크레딧이 부족합니다."));
          return;
        }
      }

      const nextCards = resolveSelectedCards(pickedCardIds, themeId, question, spread);
      const nextMessages = buildConversation(themeId, question, spread, nextCards);
      const sessionId =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `session-${Date.now()}`;

      store.setReadingMode("result");
      store.setThemeId(themeId);
      store.setSpread(spread as ReadingSpread);
      store.setQuestion(question);
      store.setSelectedCardIds(nextCards.map((card) => card.cardId));
      store.setChatMessages(nextMessages);
      store.setResultSummary("");
      store.setSessionId(sessionId);

      router.push("/reading/result");
    } catch (error) {
      Alert.alert(t("Common.error", "Error"), error instanceof Error ? error.message : "Unknown error");
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.headerBlock}>
        <Badge tone="accent" style={styles.badge}>
          {getThemeLabel(themeId)}
        </Badge>
        <Heading level={1} style={styles.title}>
          {getReadingDeckTitle(spread)}
        </Heading>
        <LocalizedText muted style={styles.subtitle}>
          {getReadingDeckDescription(spread)}
        </LocalizedText>
        <LocalizedText style={styles.question}>{question || t("ReadingMode.question_placeholder")}</LocalizedText>
      </View>

      <Card style={styles.summaryCard} contentStyle={styles.summaryCardContent}>
        <View style={styles.summaryRow}>
          <LocalizedText muted style={styles.summaryLabel}>
            {t("ReadingMode.question_prompt").replace("{theme}", getThemeLabel(themeId))}
          </LocalizedText>
          <LocalizedText muted style={styles.summaryCount}>
            {pickedCards.length}/{requiredCount}
          </LocalizedText>
        </View>
        <LocalizedText style={styles.summaryValue}>
          {pickedCards.length === 0 ? t("Reading.invoking") : pickedCards.map((card) => card.name).join(" · ")}
        </LocalizedText>
      </Card>

      <Button variant="secondary" onPress={handleAutoDraw} style={styles.secondaryAction}>
        {getReadingAutoDrawLabel(spread)}
      </Button>

      <ScrollView contentContainerStyle={styles.deckGrid} showsVerticalScrollIndicator={false}>
        {candidateCards.map((card, index) => (
          <SelectionCard
            key={card.image_url}
            cardId={card.image_url}
            positionLabel={getPositionLabel(spread, index)}
            name={getLocalizedCardName(card, locale)}
            imageUrl={card.image_url}
            selected={pickedCardIds.includes(card.image_url)}
            onPress={() => handleToggleCard(card.image_url)}
          />
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <Button onPress={handleContinue} style={styles.primaryAction} disabled={pickedCardIds.length < requiredCount || isContinuing}>
          {getReadingCtaLabel(requiredCount - pickedCardIds.length)}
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
    fontSize: 30,
    lineHeight: 34,
  },
  subtitle: {
    color: colors.mutedText,
  },
  question: {
    fontSize: 18,
    lineHeight: 24,
  },
  summaryCard: {
    backgroundColor: colors.surfaceAlt,
  },
  summaryCardContent: {
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  summaryLabel: {
    flex: 1,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontSize: 11,
    lineHeight: 14,
  },
  summaryCount: {
    color: colors.accent,
    fontFamily: typography.monoFontFamily.default,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
  secondaryAction: {
    alignSelf: "flex-start",
  },
  deckGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  cardShell: {
    flexBasis: "48%",
    flexGrow: 1,
  },
  cardShellSelected: {
    opacity: 1,
  },
  card: {
    backgroundColor: colors.surface,
  },
  cardContent: {
    gap: spacing.xs,
  },
  cardImage: {
    width: "100%",
    aspectRatio: 0.68,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundElevated,
  },
  cardPosition: {
    color: colors.accent,
    fontFamily: typography.monoFontFamily.default,
    fontSize: 11,
    lineHeight: 14,
  },
  cardName: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardId: {
    fontFamily: typography.monoFontFamily.default,
    fontSize: 10,
    lineHeight: 12,
    color: colors.mutedText,
  },
  footer: {
    paddingTop: spacing.xs,
  },
  primaryAction: {
    alignSelf: "stretch",
  },
});

export default ReadingSelectScreen;
