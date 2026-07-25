import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from "react-native";

import { Button } from "../../components/primitives/button";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { useAuthStore } from "../../stores/auth-store";
import { useYearlyReadingStore } from "../../stores/yearly-reading-store";
import { colors, radius, spacing } from "../../theme";

import { YearlySelectContent } from "./yearly-select-content";
import { getNext12Months } from "./yearly-utils";

export function YearlyShuffleView() {
  const locale = getCurrentLocale();
  const user = useAuthStore((state) => state.user);
  const { initialize, startYearlyReading, revealYearlyReading } = useYearlyReadingStore();
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleStopShuffle = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      await initialize();
      const months = getNext12Months();
      const userId = user && typeof user.id === "string" ? user.id : undefined;
      const result = await startYearlyReading(months, locale, userId);
      if (!result.success) {
        const message =
          result.error === "insufficient_credits_yearly"
            ? t("Errors.insufficient_credits_yearly", "Yearly reading requires more credits")
            : t("Common.error", "Error");
        Alert.alert(t("Common.error", "Error"), message);
        setIsProcessing(false);
        return;
      }
      await revealYearlyReading(months, locale);
      setShowResult(true);
    } finally {
      setIsProcessing(false);
    }
  };

  if (showResult) {
    return <YearlySelectContent isAutoRevealed />;
  }

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Heading level={1} style={styles.title}>
          {t("Reading.shuffling", "Shuffling...")}
        </Heading>
        <LocalizedText muted style={styles.subtitle}>
          {t("Reading.shuffling_desc", "Close your eyes and focus on your feeling.")}
        </LocalizedText>
      </View>

      <Pressable style={styles.shuffleArea} onPress={handleStopShuffle} disabled={isProcessing}>
        {[0, 1, 2, 3, 4].map((index) => (
          <View key={index} style={[styles.shuffleCard, { transform: [{ rotate: `${index * 4 - 8}deg` }] }]}>
            <LocalizedText style={styles.shuffleEmoji}>🔮</LocalizedText>
          </View>
        ))}
      </Pressable>

      <View style={styles.footer}>
        {isProcessing ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          <Button onPress={handleStopShuffle}>{t("Reading.touch_to_stop", "Touch to Stop")}</Button>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.xl,
    paddingTop: spacing["3xl"],
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  title: {
    color: colors.accent,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    lineHeight: 18,
  },
  shuffleArea: {
    width: 240,
    height: 280,
    alignItems: "center",
    justifyContent: "center",
  },
  shuffleCard: {
    position: "absolute",
    width: 120,
    height: 180,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.35)",
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  shuffleEmoji: {
    fontSize: 36,
  },
  footer: {
    paddingTop: spacing.lg,
    minHeight: 48,
  },
});

export default YearlyShuffleView;
