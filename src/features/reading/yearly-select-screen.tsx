import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { CreditControl } from "../../components/credit-control";
import { FortuneTimelineView, type FortuneMonthData } from "../../components/fortune-timeline-view";
import { Button } from "../../components/primitives/button";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { useToast } from "../../components/toast";
import { useCredits } from "../../hooks/use-credits";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { creditService } from "../../services/credit-service";
import { useAuthStore } from "../../stores/auth-store";
import { useYearlyReadingStore } from "../../stores/yearly-reading-store";
import { colors, spacing } from "../../theme";

function buildMonthList(): FortuneMonthData[] {
  const list: FortuneMonthData[] = [];
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  for (let i = 0; i < 12; i++) {
    if (month > 11) {
      month = 0;
      year++;
    }
    list.push({
      id: `${year}-${String(month + 1).padStart(2, "0")}`,
      month,
      year,
      status: "pending",
    });
    month++;
  }
  return list;
}

export function YearlySelectScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const { showToast } = useToast();
  const user = useAuthStore((s) => s.user);
  const { credits, refreshCredits } = useCredits();
  const params = useLocalSearchParams<{ auto?: string }>();
  const isAutoRevealed = params.auto === "true";

  const monthDataList = useMemo(() => buildMonthList(), []);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedCount, setLastSavedCount] = useState(0);

  const { readings, isInitialized, initialize, startReading, revealCard, saveYearlyReading, reset } =
    useYearlyReadingStore();

  useEffect(() => {
    if (!isAutoRevealed) reset();
    void initialize();
  }, [initialize, isAutoRevealed, reset]);

  const handleAdRefill = async () => {
    try {
      const identifier = await resolveCreditIdentifier(user);
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
      showToast(t("Toast.credit_refill_success", "충전 완료"), "success");
    } catch {
      showToast(t("Toast.credit_refill_fail", "충전 실패"), "error");
    }
  };

  const handleMonthAction = async (monthId: string) => {
    setError(null);
    const reading = readings[monthId];
    const userId = user && typeof user.id === "string" ? user.id : undefined;

    if (!reading || reading.status === "pending") {
      const result = await startReading(monthId, locale, userId);
      if (!result.success && result.error) {
        setError(t(`Errors.${result.error}`, result.error));
        setTimeout(() => setError(null), 5000);
      } else {
        await refreshCredits();
      }
    } else if (reading.status === "shuffling") {
      await revealCard(monthId, locale);
    }
  };

  const completedCount = Object.values(readings).filter((r) => r.status === "done").length;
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
          if (lastSavedCount === 0) showToast(t("Yearly.saved_success", "저장되었어요"), "success");
        }
      } finally {
        setIsSaving(false);
      }
    };
    void autoSave();
  }, [allRevealed, completedCount, isAutoRevealed, isSaving, lastSavedCount, saveYearlyReading, showToast, user]);

  const monthsWithStatus = monthDataList.map((m) => ({
    ...m,
    status: readings[m.id]?.status ?? "pending",
  }));

  if (!isInitialized) {
    return (
      <Screen contentStyle={styles.loadingScreen}>
        <LocalizedText style={styles.loadingEmoji}>🔮</LocalizedText>
        <LocalizedText muted>{t("Yearly.preparing", "준비 중...")}</LocalizedText>
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <LocalizedText style={styles.title}>{t("Yearly.title", "연간 운세")}</LocalizedText>
        <LocalizedText muted style={styles.subtitle}>{t("Yearly.subtitle", "12개월의 흐름")}</LocalizedText>
        <CreditControl
          freeCredits={credits.free}
          paidCredits={credits.paid}
          onRecharge={() => router.push("/pricing")}
          onAdRefill={handleAdRefill}
        />
      </View>

      <FortuneTimelineView
        months={monthsWithStatus}
        readings={readings}
        onAction={handleMonthAction}
        isInteractive
      />

      {!user && completedCount > 0 ? (
        <View style={styles.guestCta}>
          <LocalizedText style={styles.guestTitle}>{t("Result.save_suggestion_title", "로그인하고 저장하기")}</LocalizedText>
          <Button variant="secondary" onPress={() => router.push("/auth/login?returnUrl=/my")}>
            {t("Result.save_and_signup", "가입/로그인")}
          </Button>
        </View>
      ) : null}

      {error ? (
        <View style={styles.errorToast}>
          <LocalizedText style={styles.errorText}>⚠️ {error}</LocalizedText>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: spacing["2xl"], gap: spacing.lg },
  loadingScreen: { alignItems: "center", justifyContent: "center", gap: spacing.md },
  loadingEmoji: { fontSize: 42 },
  header: { gap: spacing.sm },
  title: { fontSize: 24, fontWeight: "800", color: colors.accent, textTransform: "uppercase" },
  subtitle: { fontSize: 11, letterSpacing: 2, textTransform: "uppercase" },
  guestCta: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.4)",
    backgroundColor: colors.surface,
  },
  guestTitle: { fontWeight: "700", textAlign: "center" },
  errorToast: {
    position: "absolute",
    top: spacing.xl,
    alignSelf: "center",
    backgroundColor: "rgba(220,38,38,0.95)",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
  },
  errorText: { color: "#fff", fontWeight: "700", fontSize: 12 },
});

export default YearlySelectScreen;
