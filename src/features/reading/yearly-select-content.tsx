import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { CreditControl } from "../../components/credit-control";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { useToast } from "../../components/toast";
import { useCredits } from "../../hooks/use-credits";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { creditService } from "../../services/credit-service";
import { useAuthStore } from "../../stores/auth-store";
import { useYearlyReadingStore } from "../../stores/yearly-reading-store";
import type { MonthData } from "../../types/reading";
import { colors, radius, spacing } from "../../theme";

import { FortuneTimelineView } from "./fortune-timeline-view";
import { buildMonthDataList } from "./yearly-utils";

type YearlySelectContentProps = {
  isAutoRevealed?: boolean;
};

export function YearlySelectContent({ isAutoRevealed = false }: YearlySelectContentProps) {
  const router = useRouter();
  const locale = getCurrentLocale();
  const { showToast } = useToast();
  const user = useAuthStore((state) => state.user);
  const { credits, refreshCredits } = useCredits();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedCount, setLastSavedCount] = useState(0);

  const monthDataList = useMemo<MonthData[]>(() => buildMonthDataList(), []);

  const {
    readings,
    isInitialized,
    initialize,
    startReading,
    revealCard,
    saveYearlyReading,
    reset,
  } = useYearlyReadingStore();

  useEffect(() => {
    if (!isAutoRevealed) {
      reset();
    }
    void initialize();
  }, [initialize, reset, isAutoRevealed]);

  const handleAdRefill = async () => {
    try {
      const identifier = await resolveCreditIdentifier(user);
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
    } catch (refillError) {
      if (__DEV__) console.warn("Ad refill failed:", refillError);
    }
  };

  const translateError = (errorKey: string) => {
    const map: Record<string, string> = {
      no_identifier: t("Common.error", "Error"),
      insufficient_credits: t("Errors.insufficient_credits", "Insufficient credits"),
      insufficient_credits_yearly: t("Errors.insufficient_credits_yearly", "Insufficient credits for yearly reading"),
      credit_deduction_fail: t("Common.error", "Error"),
      credit_check_fail: t("Common.error", "Error"),
      reading_in_progress: t("Common.error", "Error"),
    };
    return map[errorKey] ?? t(`Errors.${errorKey}`, errorKey);
  };

  const handleMonthAction = async (monthId: string) => {
    setError(null);
    const reading = readings[monthId];
    const userId = user && typeof user.id === "string" ? user.id : undefined;

    if (!reading || reading.status === "pending") {
      const result = await startReading(monthId, locale, userId);
      if (!result.success && result.error) {
        setError(translateError(result.error));
        setTimeout(() => setError(null), 5000);
      } else {
        await refreshCredits();
      }
      return;
    }

    if (reading.status === "shuffling") {
      await revealCard(monthId, locale);
    }
  };

  const completedCount = Object.values(readings).filter((reading) => reading.status === "done").length;
  const allRevealed = completedCount > 0 && completedCount === Object.keys(readings).length;

  useEffect(() => {
    const autoSave = async () => {
      const readingType = isAutoRevealed ? "yearly" : "monthly-select";
      const shouldTrigger = readingType === "yearly" ? allRevealed : completedCount > lastSavedCount;

      if (!shouldTrigger || isSaving) return;

      const identifier = await resolveCreditIdentifier(user);
      setIsSaving(true);
      try {
        const result = await saveYearlyReading(identifier, readingType);
        if (result.success) {
          setLastSavedCount(completedCount);
          if (lastSavedCount === 0) {
            Alert.alert(t("Yearly.saved_success", "Reading saved"));
          }
        }
      } catch (saveError) {
        if (__DEV__) console.warn("Auto-save failed:", saveError);
      } finally {
        setIsSaving(false);
      }
    };

    void autoSave();
  }, [user, allRevealed, completedCount, lastSavedCount, isSaving, isAutoRevealed, saveYearlyReading]);

  const monthsWithStatus: MonthData[] = monthDataList.map((month) => ({
    ...month,
    status: readings[month.id]?.status ?? "pending",
  }));

  if (!isInitialized) {
    return (
      <Screen contentStyle={styles.loadingScreen}>
        <LocalizedText style={styles.loadingEmoji}>🔮</LocalizedText>
        <LocalizedText muted style={styles.loadingText}>
          {t("Yearly.preparing", "Preparing cards...")}
        </LocalizedText>
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.backdropGlowOne} />
      <View style={styles.backdropGlowTwo} />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <LocalizedText style={styles.titleEmoji}>🗓️</LocalizedText>
          <Heading level={1} style={styles.title}>
            {t("Yearly.title", "Yearly Forecast")}
          </Heading>
        </View>
        <LocalizedText muted style={styles.subtitle}>
          {t("Yearly.subtitle", "Monthly tarot insights")}
        </LocalizedText>
        <CreditControl
          freeCredits={credits.free}
          paidCredits={credits.paid}
          onAdRefill={handleAdRefill}
          style={styles.creditControl}
        />
      </View>

      <ScrollView contentContainerStyle={styles.timelineScroll} showsVerticalScrollIndicator={false}>
        <FortuneTimelineView
          months={monthsWithStatus}
          readings={readings}
          onAction={handleMonthAction}
          isInteractive
          onToast={showToast}
        />

        {!user && completedCount > 0 ? (
          <View style={styles.guestCta}>
            <LocalizedText style={styles.guestTitle}>{t("Result.save_suggestion_title", "Save your reading")}</LocalizedText>
            <LocalizedText muted style={styles.guestDesc}>
              {t("Result.save_suggestion_desc", "Sign up to view anytime")}
            </LocalizedText>
            <Pressable style={styles.guestButton} onPress={() => router.push("/auth/signup")}>
              <LocalizedText style={styles.guestButtonText}>
                {t("Result.save_and_signup", "Sign up and save")}
              </LocalizedText>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>

      {error ? (
        <Pressable style={styles.errorToast} onPress={() => setError(null)}>
          <LocalizedText style={styles.errorText}>⚠️ {error}</LocalizedText>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
    paddingTop: spacing["2xl"],
    position: "relative",
  },
  loadingScreen: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingTop: spacing["4xl"],
  },
  loadingEmoji: {
    fontSize: 40,
  },
  loadingText: {
    fontSize: 14,
  },
  backdropGlowOne: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 220,
    height: 220,
    borderRadius: radius.full,
    backgroundColor: colors.nebulaPurple,
    opacity: 0.12,
  },
  backdropGlowTwo: {
    position: "absolute",
    left: -100,
    top: 140,
    width: 260,
    height: 260,
    borderRadius: radius.full,
    backgroundColor: colors.nebulaBlue,
    opacity: 0.08,
  },
  header: {
    gap: spacing.sm,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  titleEmoji: {
    fontSize: 22,
  },
  title: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  creditControl: {
    alignSelf: "flex-end",
  },
  timelineScroll: {
    paddingBottom: spacing["4xl"],
  },
  guestCta: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.5)",
    backgroundColor: "rgba(26,22,37,0.8)",
    gap: spacing.sm,
    alignItems: "center",
  },
  guestTitle: {
    fontWeight: "700",
    textAlign: "center",
  },
  guestDesc: {
    fontSize: 12,
    textAlign: "center",
  },
  guestButton: {
    width: "100%",
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    alignItems: "center",
  },
  guestButtonText: {
    color: "#000",
    fontWeight: "800",
    fontSize: 13,
  },
  errorToast: {
    position: "absolute",
    top: spacing["3xl"],
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: "rgba(220,38,38,0.95)",
    borderWidth: 1,
    borderColor: "rgba(248,113,113,0.8)",
  },
  errorText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
});

export default YearlySelectContent;
