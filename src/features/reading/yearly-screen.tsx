import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { CreditControl } from "../../components/credit-control";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { MONTHLY_READING_COST, YEARLY_READING_COST } from "../../constants/credit-costs";
import { useCredits } from "../../hooks/use-credits";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { creditService } from "../../services/credit-service";
import { useAuthStore } from "../../stores/auth-store";
import { useReadingStore } from "../../stores/reading-store";
import { colors, radius, spacing } from "../../theme";

const copy = {
  ko: {
    title: "연간 리딩",
    subtitle: "별자리가 알려주는 당신의 일년",
    fullYear: "연간 전체 리딩",
    fullYearDesc: "12개월 전체를 한 번에 펼쳐보세요",
    monthlyPick: "월별 선택 리딩",
    monthlyPickDesc: "원하는 달만 선택해서 리딩하세요",
    costPerCard: "🪙 / 카드",
  },
  en: {
    title: "Yearly Reading",
    subtitle: "What the stars hold for your year",
    fullYear: "Full Year Spread",
    fullYearDesc: "Reveal all 12 months at once",
    monthlyPick: "Monthly Pick",
    monthlyPickDesc: "Choose specific months to read",
    costPerCard: "🪙 / card",
  },
  vi: {
    title: "Boi Bai Nam",
    subtitle: "Nhung gi sao chieu mang lai cho ban",
    fullYear: "Toan Bo Nam",
    fullYearDesc: "Kham pha ca 12 thang cung mot luc",
    monthlyPick: "Chon Thang",
    monthlyPickDesc: "Chon thang cu the de xem boi",
    costPerCard: "🪙 / la",
  },
} as const;

export function YearlyReadingScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const c = copy[locale] ?? copy.en;
  const user = useAuthStore((s) => s.user);
  const { credits, refreshCredits } = useCredits();
  const [showError, setShowError] = useState(false);
  const setReadingMode = useReadingStore((state) => state.setReadingMode);
  const setThemeId = useReadingStore((state) => state.setThemeId);
  const setSpread = useReadingStore((state) => state.setSpread);

  const totalCredits = credits.free + credits.paid;
  const canAffordYearly = totalCredits >= YEARLY_READING_COST;

  const handleAdRefill = async () => {
    try {
      const identifier = await resolveCreditIdentifier(user);
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
    } catch (error) {
      if (__DEV__) console.warn("Ad refill failed:", error);
    }
  };

  const handleFullYear = () => {
    if (!canAffordYearly) {
      setShowError(true);
      setTimeout(() => setShowError(false), 3000);
      return;
    }

    setReadingMode("select");
    setThemeId("general");
    setSpread("yearly");
    router.push({
      pathname: "/reading/select",
      params: { spread: "yearly", theme: "general", question: "" },
    } as never);
  };

  const handleMonthlyPick = () => {
    setReadingMode("select");
    setThemeId("general");
    setSpread("monthly-select");
    router.push({
      pathname: "/reading/select",
      params: { spread: "monthly-select", theme: "general", question: "" },
    } as never);
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.backdropGlowOne} />
      <View style={styles.backdropGlowTwo} />

      <View style={styles.header}>
        <CreditControl
          freeCredits={credits.free}
          paidCredits={credits.paid}
          onAdRefill={handleAdRefill}
          style={styles.creditControl}
        />
        <Heading level={1} style={styles.title}>{c.title}</Heading>
        <LocalizedText muted style={styles.subtitle}>{c.subtitle}</LocalizedText>
      </View>

      <View style={styles.optionsContainer}>
        {/* Full Year Option */}
        <Pressable
          style={[styles.optionCard, styles.optionCardGold, !canAffordYearly && styles.optionCardDisabled]}
          onPress={handleFullYear}
          disabled={!canAffordYearly}
        >
          <View style={[styles.priceBadge, !canAffordYearly && styles.priceBadgeDisabled]}>
            <LocalizedText style={[styles.priceBadgeText, !canAffordYearly && styles.priceBadgeTextDisabled]}>
              {YEARLY_READING_COST} 🪙
            </LocalizedText>
          </View>
          <LocalizedText style={styles.optionEmoji}>📅</LocalizedText>
          <Heading level={3} style={styles.optionTitle}>{c.fullYear}</Heading>
          <LocalizedText muted style={styles.optionDesc}>{c.fullYearDesc}</LocalizedText>
          {!canAffordYearly ? (
            <LocalizedText style={styles.needMoreText}>
              {t("ReadingMode.need_more", "Need {amount} more").replace("{amount}", String(YEARLY_READING_COST - totalCredits))}
            </LocalizedText>
          ) : null}
        </Pressable>

        {/* Monthly Pick Option */}
        <Pressable style={[styles.optionCard, styles.optionCardPurple]} onPress={handleMonthlyPick}>
          <View style={[styles.priceBadge, styles.priceBadgePurple]}>
            <LocalizedText style={styles.priceBadgePurpleText}>{MONTHLY_READING_COST} {c.costPerCard}</LocalizedText>
          </View>
          <LocalizedText style={styles.optionEmoji}>👆</LocalizedText>
          <Heading level={3} style={styles.optionTitle}>{c.monthlyPick}</Heading>
          <LocalizedText muted style={styles.optionDesc}>{c.monthlyPickDesc}</LocalizedText>
        </Pressable>
      </View>

      {showError ? (
        <View style={styles.errorToast}>
          <LocalizedText style={styles.errorToastText}>{t("ReadingMode.error_insufficient", "Insufficient credits")}</LocalizedText>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.xl,
    paddingTop: spacing["3xl"],
    position: "relative",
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
    alignItems: "center",
    gap: spacing.sm,
  },
  creditControl: {
    alignSelf: "flex-end",
  },
  optionCardDisabled: {
    opacity: 0.6,
  },
  priceBadgeDisabled: {
    backgroundColor: "rgba(239,68,68,0.85)",
  },
  priceBadgeTextDisabled: {
    color: "#fff",
  },
  needMoreText: {
    marginTop: spacing.sm,
    fontSize: 10,
    color: "#f87171",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  errorToast: {
    position: "absolute",
    top: spacing["3xl"],
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: "rgba(220,38,38,0.95)",
  },
  errorToastText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  title: {
    textAlign: "center",
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 13,
    lineHeight: 18,
  },
  optionsContainer: {
    gap: spacing.lg,
  },
  optionCard: {
    position: "relative",
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing["2xl"],
    alignItems: "center",
    gap: spacing.sm,
    overflow: "hidden",
  },
  optionCardGold: {
    backgroundColor: "rgba(26,22,37,0.9)",
    borderColor: "rgba(212,175,55,0.4)",
  },
  optionCardPurple: {
    backgroundColor: "rgba(26,22,37,0.9)",
    borderColor: "rgba(147,51,234,0.3)",
  },
  priceBadge: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  priceBadgeText: {
    color: "#000",
    fontSize: 11,
    fontWeight: "900",
  },
  priceBadgePurple: {
    backgroundColor: "rgba(147,51,234,0.8)",
  },
  priceBadgePurpleText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "900",
  },
  optionEmoji: {
    fontSize: 40,
    lineHeight: 48,
  },
  optionTitle: {
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  optionDesc: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 17,
  },
});

export default YearlyReadingScreen;
