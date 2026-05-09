import { useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { DAILY_FREE_CREDITS, AD_REWARD_CREDITS, SINGLE_CARD_COST, THREE_CARD_COST, YEARLY_READING_COST } from "@/constants/credit-costs";
import { CREDIT_PACKAGES } from "@/constants/credit-packages";
import { Badge } from "@/components/primitives/badge";
import { Button } from "@/components/primitives/button";
import { Card } from "@/components/primitives/card";
import { Heading } from "@/components/primitives/heading";
import { LocalizedText } from "@/components/primitives/localized-text";
import { Screen } from "@/components/primitives/screen";
import { getCurrentLocale } from "@/lib/i18n/runtime";
import { colors, spacing } from "@/theme";
import type { CreditPackage } from "@/constants/credit-packages";

const copy = {
  en: {
    title: "Credit Store",
    subtitle: "Top up credits for deeper readings. App packages are ready for Android IAP wiring.",
    freeGift: "Daily Free Gift",
    adReward: "Ad Reward",
    packages: "Premium Packages",
    buy: "Prepare Purchase",
  },
  ko: {
    title: "크레딧 스토어",
    subtitle: "더 깊은 리딩을 위해 크레딧을 충전하세요. 앱 패키지는 Android IAP 연동 기준으로 정리돼 있어요.",
    freeGift: "매일 무료 선물",
    adReward: "광고 보상",
    packages: "프리미엄 패키지",
    buy: "구매 준비",
  },
  vi: {
    title: "Cua hang credit",
    subtitle: "Nap credit cho nhung buoi trai bai sau hon. Goi trong app da san sang cho Android IAP.",
    freeGift: "Qua mien phi hang ngay",
    adReward: "Thuong quang cao",
    packages: "Goi cao cap",
    buy: "Chuan bi mua",
  },
} as const;

function CreditStatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string;
  subtitle: string;
}) {
  return (
    <Card style={styles.statCard}>
      <LocalizedText muted>{title}</LocalizedText>
      <Heading level={3}>{value}</Heading>
      <LocalizedText muted>{subtitle}</LocalizedText>
    </Card>
  );
}

export function PricingScreen() {
  const locale = getCurrentLocale();
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const packages = CREDIT_PACKAGES as readonly CreditPackage[];

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{screenCopy.title}</Badge>
        <Heading level={1}>{screenCopy.title}</Heading>
        <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
      </View>

      <View style={styles.statsRow}>
        <CreditStatCard
          title={screenCopy.freeGift}
          value={`${DAILY_FREE_CREDITS}`}
          subtitle={`1-card ${SINGLE_CARD_COST} / 3-card ${THREE_CARD_COST}`}
        />
        <CreditStatCard
          title={screenCopy.adReward}
          value={`${AD_REWARD_CREDITS}`}
          subtitle={`Yearly ${YEARLY_READING_COST}`}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Heading level={3}>{screenCopy.packages}</Heading>
      </View>

      <ScrollView contentContainerStyle={styles.packageList} showsVerticalScrollIndicator={false}>
        {packages.map((pkg) => (
          <Card key={pkg.id} style={[styles.packageCard, pkg.popular && styles.packageCardPopular]}>
            <View style={styles.packageHeader}>
              <Heading level={3}>{pkg.credits.toLocaleString()}</Heading>
              {pkg.popular ? <Badge tone="success">POPULAR</Badge> : null}
            </View>
            <LocalizedText muted>{pkg.id.toUpperCase()}</LocalizedText>
            <LocalizedText style={styles.priceText}>${pkg.price.toFixed(2)}</LocalizedText>
            {pkg.label ? <LocalizedText style={styles.labelText}>{pkg.label}</LocalizedText> : null}
            <Button variant={pkg.popular ? "primary" : "secondary"}>{screenCopy.buy}</Button>
          </Card>
        ))}
      </ScrollView>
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
  statsRow: {
    gap: spacing.sm,
  },
  statCard: {
    backgroundColor: colors.surfaceAlt,
  },
  sectionHeader: {
    marginTop: spacing.sm,
  },
  packageList: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  packageCard: {
    backgroundColor: colors.surface,
  },
  packageCardPopular: {
    backgroundColor: colors.surfaceAlt,
  },
  packageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  priceText: {
    color: colors.accent,
    fontSize: 18,
    lineHeight: 24,
  },
  labelText: {
    color: colors.success,
  },
});

export default PricingScreen;
