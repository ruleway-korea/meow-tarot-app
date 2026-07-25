import { useCallback, useEffect, useState } from "react";
import { AppState, Pressable, StyleSheet, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import { CreditControl } from "@/components/credit-control";
import { PaymentModal } from "@/components/payment-modal";
import { Button } from "@/components/primitives/button";
import { Card } from "@/components/primitives/card";
import { Heading } from "@/components/primitives/heading";
import { LocalizedText } from "@/components/primitives/localized-text";
import { ModalShell } from "@/components/primitives/modal-shell";
import { Screen } from "@/components/primitives/screen";
import { useToast } from "@/components/toast";
import { AD_REWARD_CREDITS, DAILY_FREE_CREDITS } from "@/constants/credit-costs";
import { CREDIT_PACKAGES, type CreditPackage } from "@/constants/credit-packages";
import { getCurrentLocale, t } from "@/lib/i18n/runtime";
import { authService } from "@/services/auth-service";
import { creditService, type UserCredits } from "@/services/credit-service";
import { iapService } from "@/services/iap-service";
import { useAuthStore } from "@/stores/auth-store";
import { colors, radius, spacing } from "@/theme";

export function PricingScreen() {
  const packages = CREDIT_PACKAGES as readonly CreditPackage[];
  const router = useRouter();
  const locale = getCurrentLocale();
  const { showToast } = useToast();
  const user = useAuthStore((state) => state.user);
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [isAdLoading, setIsAdLoading] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);
  const [showComingSoon, setShowComingSoon] = useState(false);

  const refreshCredits = useCallback(async () => {
    try {
      const userId = user && typeof user.id === "string" ? user.id : undefined;
      const guestId = userId ? undefined : await authService.getGuestId();
      const result = await creditService.getCredits({ userId, guestId });
      setCredits(result);
    } catch {
      // silent
    }
  }, [user]);

  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  useEffect(() => {
    iapService.initialize().catch(() => {});
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshCredits();
    }, [refreshCredits]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        refreshCredits();
      }
    });
    return () => subscription.remove();
  }, [refreshCredits]);

  const handleAdRefill = async () => {
    if (isAdLoading) return;

    const userId = user && typeof user.id === "string" ? user.id : undefined;
    const guestId = userId ? undefined : await authService.getGuestId();
    const identifier = userId ? { userId } : { guestId };

    setIsAdLoading(true);
    try {
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
      showToast(t("Pricing.ad_success"), "success");
    } catch {
      showToast(t("Pricing.ad_fail"), "error");
    } finally {
      setIsAdLoading(false);
    }
  };

  const handlePurchaseClick = async (pkg: CreditPackage) => {
    if (!user) {
      router.push("/auth/login?returnUrl=/pricing" as never);
      return;
    }

    const product = {
      id: pkg.id,
      credits: pkg.credits,
      price: `$${pkg.price}`,
      currency: "USD",
      amount: pkg.price,
    };

    try {
      showToast(t("Pricing.payment_processing", "결제 처리 중이다냥... 🐾"), "success");
      const result = await iapService.purchaseProduct(product);
      if (result.success) {
        showToast(t("Pricing.payment_success", "충전이 완료되었습니다냥! ✨"), "success");
        await refreshCredits();
      } else {
        showToast(result.error ?? t("Pricing.payment_fail", "결제에 실패했다냥. 😿"), "error");
      }
    } catch {
      showToast(t("Pricing.payment_fail", "결제에 실패했다냥. 😿"), "error");
    }
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <CreditControl
          freeCredits={credits?.free_credits ?? 0}
          paidCredits={credits?.paid_credits ?? 0}
          onRecharge={() => { /* pricing page is the recharge destination */ }}
          onAdRefill={handleAdRefill}
          style={styles.creditControlRow}
        />
        <Heading level={1} style={styles.title}>{t("Pricing.title")}</Heading>
        <LocalizedText muted style={styles.subtitle}>{t("Pricing.subtitle")}</LocalizedText>
      </View>

      <View style={styles.rewardGrid}>
        <Card style={styles.rewardCard} contentStyle={styles.rewardContent}>
          <LocalizedText style={styles.rewardIcon}>🎁</LocalizedText>
          <Heading level={3} style={styles.rewardTitle}>{t("Pricing.daily_free_title")}</Heading>
          <LocalizedText muted style={styles.rewardDesc}>{t("Pricing.daily_free_desc")}</LocalizedText>
          <View style={styles.rewardPill}>
            <LocalizedText style={styles.rewardPillText}>{DAILY_FREE_CREDITS} {t("Pricing.credits")}</LocalizedText>
          </View>
        </Card>

        <Card style={styles.rewardCard} contentStyle={styles.rewardContent}>
          <View style={styles.comingSoonOverlay} pointerEvents="none">
            <View style={styles.comingSoonBadge}>
              <LocalizedText style={styles.comingSoonBadgeText}>{t("Pricing.coming_soon")}</LocalizedText>
            </View>
          </View>
          <LocalizedText style={[styles.rewardIcon, styles.rewardIconMuted]}>📺</LocalizedText>
          <Heading level={3} style={[styles.rewardTitle, styles.rewardTitleMuted]}>{t("Pricing.watch_ad_title")}</Heading>
          <LocalizedText muted style={[styles.rewardDesc, styles.rewardDescMuted]}>{t("Pricing.watch_ad_desc")}</LocalizedText>
          <View style={[styles.rewardPill, styles.rewardPillMuted]}>
            <LocalizedText style={styles.rewardPillTextMuted}>+{AD_REWARD_CREDITS} {t("Pricing.credits")}</LocalizedText>
          </View>
        </Card>
      </View>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <LocalizedText style={styles.dividerLabel}>{t("Pricing.premium_packages")}</LocalizedText>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.packageGrid}>
        {packages.map((pkg) => (
          <Pressable
            key={pkg.id}
            style={[styles.packageCard, pkg.popular && styles.popularPackage]}
            onPress={() => handlePurchaseClick(pkg)}
          >
            {pkg.popular ? (
              <View style={styles.popularBadge}>
                <LocalizedText style={styles.popularBadgeText}>🔥 {t("Pricing.most_popular")}</LocalizedText>
              </View>
            ) : null}
            {pkg.label ? (
              <LocalizedText style={styles.packageBonus}>{pkg.label}</LocalizedText>
            ) : null}
            <LocalizedText style={styles.packageCoin}>🪙</LocalizedText>
            <LocalizedText style={styles.packageCredits}>{pkg.credits.toLocaleString()}</LocalizedText>
            <LocalizedText style={styles.packageUnit}>{t("Pricing.credits")}</LocalizedText>
            <View style={styles.packageDivider} />
            <LocalizedText style={[styles.packagePrice, pkg.popular && styles.popularPrice]}>
              ${pkg.price}
            </LocalizedText>
          </Pressable>
        ))}
      </View>

      {selectedPackage && user ? (
        <PaymentModal
          visible
          credits={selectedPackage.credits}
          amount={selectedPackage.price}
          packageId={selectedPackage.id}
          onClose={() => setSelectedPackage(null)}
          onCheckoutOpened={() => {
            showToast(t("Pricing.payment_return_hint"), "success");
          }}
        />
      ) : null}

      {showComingSoon ? (
        <ModalShell visible onRequestClose={() => setShowComingSoon(false)}>
          <View style={styles.selectionContent}>
            <LocalizedText style={styles.modalIcon}>🔮</LocalizedText>
            <Heading level={3} style={styles.modalTitle}>{t("Pricing.coming_soon_title")}</Heading>
            <LocalizedText muted style={styles.modalDesc}>{t("Pricing.coming_soon_desc")}</LocalizedText>
            <LocalizedText muted style={styles.modalHint}>{t("Pricing.coming_soon_hint")}</LocalizedText>
            <Button onPress={() => setShowComingSoon(false)}>{t("Common.confirm", "Confirm")}</Button>
          </View>
        </ModalShell>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["3xl"],
    gap: spacing["2xl"],
  },
  header: {
    alignItems: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  creditControlRow: {
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.accent,
    textAlign: "center",
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  subtitle: {
    color: "#d9c6ff",
    textAlign: "center",
  },
  rewardGrid: {
    gap: spacing.lg,
  },
  rewardCard: {
    overflow: "hidden",
    borderColor: "rgba(255,255,255,0.1)",
  },
  rewardContent: {
    alignItems: "center",
    minHeight: 190,
  },
  comingSoonOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  comingSoonBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: "#FFA500",
    transform: [{ rotate: "-5deg" }],
  },
  comingSoonBadgeText: {
    color: "#000",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  rewardIconMuted: {
    opacity: 0.5,
  },
  rewardTitleMuted: {
    opacity: 0.5,
  },
  rewardDescMuted: {
    opacity: 0.3,
  },
  rewardPillMuted: {
    opacity: 0.6,
  },
  rewardPillTextMuted: {
    color: "rgba(255,255,255,0.2)",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  rewardIcon: {
    fontSize: 42,
    lineHeight: 48,
  },
  rewardTitle: {
    textAlign: "center",
  },
  rewardDesc: {
    color: "#c5a6ff",
    textAlign: "center",
    fontSize: 12,
    lineHeight: 16,
  },
  rewardPill: {
    alignSelf: "stretch",
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    paddingVertical: spacing.md,
    alignItems: "center",
  },
  rewardPillText: {
    color: "rgba(255,255,255,0.56)",
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  dividerLabel: {
    color: "#b58cff",
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 1.6,
    textTransform: "uppercase",
  },
  packageGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  packageCard: {
    width: "47%",
    minHeight: 132,
    position: "relative",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: colors.surface,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "visible",
  },
  popularPackage: {
    borderColor: colors.accent,
    shadowColor: colors.accent,
    shadowOpacity: 0.25,
    shadowRadius: 18,
  },
  popularBadge: {
    position: "absolute",
    top: -12,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    zIndex: 2,
  },
  popularBadgeText: {
    color: "#05040a",
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "900",
    letterSpacing: -0.2,
    textTransform: "uppercase",
  },
  packageBonus: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    color: colors.accent,
    fontSize: 10,
    lineHeight: 12,
    fontWeight: "700",
  },
  packageCoin: {
    fontSize: 24,
    lineHeight: 28,
    marginBottom: spacing.xs,
  },
  packageCredits: {
    color: colors.text,
    textAlign: "center",
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "700",
  },
  packageUnit: {
    color: "#c5a6ff",
    fontSize: 10,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  packageDivider: {
    alignSelf: "stretch",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginVertical: spacing.md,
  },
  packagePrice: {
    color: colors.text,
    textAlign: "center",
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "700",
  },
  popularPrice: {
    color: colors.accent,
  },
  selectionContent: {
    alignItems: "center",
    gap: spacing.md,
  },
  modalIcon: {
    fontSize: 52,
    lineHeight: 58,
  },
  modalTitle: {
    textAlign: "center",
  },
  modalDesc: {
    color: "#d9c6ff",
    textAlign: "center",
    lineHeight: 22,
  },
  modalHint: {
    color: "rgba(197,166,255,0.5)",
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
  },
});

export default PricingScreen;
