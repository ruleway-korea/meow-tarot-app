import { StyleSheet, View, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { colors, radius, spacing, typography } from "../../theme";

import { getDailyHomeSpread } from "./home-spread";
import { getHomeSpreadCopy, getLocalizedTarotCardName } from "./home-copy";

function HomeSpreadCard({
  number,
  name,
  category,
  style,
}: {
  number: number;
  name: string;
  category: string;
  style: ViewStyle;
}) {
  return (
    <View style={[styles.spreadCardShell, style]}>
      <Card style={styles.spreadCard} contentStyle={styles.spreadCardContent}>
        <LocalizedText style={styles.spreadNumber}>{String(number).padStart(2, "0")}</LocalizedText>
        <Heading level={4} style={styles.spreadName}>
          {name}
        </Heading>
        <LocalizedText muted style={styles.spreadCategory}>
          {category}
        </LocalizedText>
      </Card>
    </View>
  );
}

export function HomeScreen() {
  const spread = getDailyHomeSpread();
  const router = useRouter();
  const locale = getCurrentLocale();
  const spreadCopy = getHomeSpreadCopy();

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.backdropGlowOne} />
      <View style={styles.backdropGlowTwo} />

      <View style={styles.heroBlock}>
        <View style={styles.logoMark}>
          <LocalizedText style={styles.logoMarkText}>MIO</LocalizedText>
        </View>
        <Heading level={1} style={styles.title}>
          {t("Index.title")}
        </Heading>
        <LocalizedText style={styles.intro}>{t("Index.intro_sophisticated")}</LocalizedText>
        <LocalizedText style={styles.emphasis}>{t("Index.intro_empathetic")}</LocalizedText>
        <LocalizedText muted style={styles.description}>
          {t("Index.description")}
        </LocalizedText>
      </View>

      <Button testID="home-main-cta" style={styles.primaryAction} onPress={() => router.push("/reading/chat")}>
        {t("Index.cta")}
      </Button>

      <Card style={styles.yearlyCard} contentStyle={styles.yearlyCardContent}>
        <Badge tone="accent" style={styles.sectionBadge}>
          {t("Index.yearly_reading")}
        </Badge>
        <Heading level={2} style={styles.yearlyTitle}>
          {t("Metadata.yearly.title")}
        </Heading>
        <LocalizedText muted style={styles.yearlyDescription}>
          {t("Metadata.yearly.description")}
        </LocalizedText>
        <Button
          variant="secondary"
          style={styles.secondaryAction}
          onPress={() => router.push({ pathname: "/reading/select", params: { spread: "yearly" } })}
        >
          {t("Index.yearly_reading")}
        </Button>
      </Card>

      <Card style={styles.refillBanner} contentStyle={styles.refillBannerContent}>
        <View style={styles.refillHeader}>
          <Badge tone="success" style={styles.liveBadge}>
            {t("Index.daily_refill_event")}
          </Badge>
          <LocalizedText style={styles.refillCopy}>{t("Index.daily_refill")}</LocalizedText>
        </View>
        <View style={styles.refillPillRow}>
          <View style={styles.refillPill}>
            <LocalizedText muted style={styles.refillPillLabel}>
              {t("Index.daily_refill_old")}
            </LocalizedText>
          </View>
          <LocalizedText style={styles.refillArrow}>-&gt;</LocalizedText>
          <View style={styles.refillPill}>
            <LocalizedText style={styles.refillPillHighlight}>{t("Index.daily_refill_new")}</LocalizedText>
          </View>
        </View>
      </Card>

      <View style={styles.spreadSection}>
        <View style={styles.spreadHeader}>
          <LocalizedText muted style={styles.spreadEyebrow}>
            {spreadCopy.eyebrow}
          </LocalizedText>
          <Heading level={3} style={styles.spreadTitle}>
            {spreadCopy.title}
          </Heading>
        </View>
        <View style={styles.spreadGrid}>
          {spread.map((card, index) => (
            <HomeSpreadCard
              key={`${card.number}-${card.name_en}`}
              number={card.number}
              name={getLocalizedTarotCardName(card, locale)}
              category={card.category}
              style={spreadCardVariants[index]}
            />
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "relative",
    paddingTop: spacing["2xl"],
    gap: spacing.xl,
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
    top: 120,
    width: 260,
    height: 260,
    borderRadius: radius.full,
    backgroundColor: colors.nebulaBlue,
    opacity: 0.08,
  },
  heroBlock: {
    gap: spacing.sm,
  },
  logoMark: {
    alignSelf: "flex-start",
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoMarkText: {
    fontSize: 12,
    lineHeight: 14,
    color: colors.accent,
    fontFamily: typography.monoFontFamily.default,
    letterSpacing: 1.4,
  },
  title: {
    marginTop: spacing.sm,
    fontSize: 44,
    lineHeight: 46,
    maxWidth: 320,
  },
  intro: {
    color: colors.accent,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  emphasis: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
  },
  description: {
    maxWidth: 360,
    color: colors.mutedText,
  },
  primaryAction: {
    alignSelf: "stretch",
  },
  yearlyCard: {
    backgroundColor: colors.surfaceAlt,
  },
  yearlyCardContent: {
    gap: spacing.sm,
  },
  sectionBadge: {
    marginBottom: spacing.xs,
  },
  yearlyTitle: {
    fontSize: 24,
    lineHeight: 30,
  },
  yearlyDescription: {
    color: colors.mutedText,
  },
  secondaryAction: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
  },
  refillBanner: {
    backgroundColor: colors.surfaceMuted,
  },
  refillBannerContent: {
    gap: spacing.sm,
  },
  refillHeader: {
    gap: spacing.sm,
  },
  liveBadge: {
    alignSelf: "flex-start",
  },
  refillCopy: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600",
  },
  refillPillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  refillPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  refillPillLabel: {
    color: colors.mutedText,
  },
  refillPillHighlight: {
    color: colors.success,
    fontWeight: "600",
  },
  refillArrow: {
    color: colors.accent,
    fontSize: 16,
    lineHeight: 20,
  },
  spreadSection: {
    gap: spacing.md,
  },
  spreadHeader: {
    gap: spacing.xs,
  },
  spreadEyebrow: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  spreadTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  spreadGrid: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  spreadCardShell: {
    flexGrow: 1,
    flexBasis: "46%",
  },
  spreadCard: {
    backgroundColor: colors.surface,
    minHeight: 124,
  },
  spreadCardContent: {
    gap: spacing.xs,
  },
  spreadNumber: {
    color: colors.accent,
    fontFamily: typography.monoFontFamily.default,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 1.4,
  },
  spreadName: {
    fontSize: 14,
    lineHeight: 18,
  },
  spreadCategory: {
    fontSize: 12,
    lineHeight: 16,
  },
  spreadCard0: {
    transform: [{ rotate: "-2deg" }, { translateY: 0 }],
  },
  spreadCard1: {
    transform: [{ rotate: "1deg" }, { translateY: 8 }],
  },
  spreadCard2: {
    transform: [{ rotate: "-1deg" }, { translateY: -4 }],
  },
  spreadCard3: {
    transform: [{ rotate: "2deg" }, { translateY: 4 }],
  },
});

const spreadCardVariants = [
  styles.spreadCard0,
  styles.spreadCard1,
  styles.spreadCard2,
  styles.spreadCard3,
] as const;

export default HomeScreen;
