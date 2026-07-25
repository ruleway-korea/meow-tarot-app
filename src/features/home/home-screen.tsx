import { Image, StyleSheet, View, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";

import { AppFooter } from "../../components/app-footer";
import { Button } from "../../components/primitives/button";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { colors, radius, spacing } from "../../theme";

import { getDailyHomeSpread } from "./home-spread";
import { getLocalizedTarotCardName } from "./home-copy";
import { getCardImageSource } from "../reading/card-assets";
import logoImage from "../../../assets/images/meow-tarot-logo_bgremove.png";

function HomeSpreadCard({
  name,
  imageUrl,
  style,
}: {
  name: string;
  imageUrl: string;
  style: ViewStyle;
}) {
  return (
    <View style={[styles.spreadCardShell, style]}>
      <View style={styles.spreadImageFrame}>
        <Image
          accessibilityLabel={name}
          source={getCardImageSource(imageUrl)}
          style={styles.spreadImage}
        />
      </View>
    </View>
  );
}

export function HomeScreen() {
  const spread = getDailyHomeSpread();
  const router = useRouter();
  const locale = getCurrentLocale();

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.backdropGlowOne} />
      <View style={styles.backdropGlowTwo} />

      <View style={styles.topGroup}>
        <View style={styles.heroBlock}>
          <Image
            resizeMode="contain"
            source={logoImage}
            style={styles.logoImage}
          />
          <LocalizedText style={styles.intro}>{t("Index.intro_sophisticated")}</LocalizedText>
          <LocalizedText style={styles.emphasis}>{t("Index.intro_empathetic")}</LocalizedText>
          <LocalizedText muted style={styles.description}>
            {t("Index.description")}
          </LocalizedText>
        </View>

        <View style={styles.actionGroup}>
        <Button
          testID="home-main-cta"
          variant="light"
          style={styles.primaryAction}
          labelStyle={styles.primaryActionLabel}
          onPress={() => router.push("/reading/chat")}
        >
          {t("Index.cta")}
        </Button>

        <Button
          variant="ghost"
          style={styles.yearlyLink}
          labelStyle={styles.yearlyLinkLabel}
          onPress={() => router.push("/reading/yearly")}
        >
          {t("Index.yearly_reading")}
        </Button>

        <Button
          variant="ghost"
          style={styles.luckyLink}
          labelStyle={styles.luckyLinkLabel}
          onPress={() => router.push("/lucky" as never)}
        >
          {t("Index.lucky_reading")}
        </Button>

        <View style={styles.refillBanner}>
          <LocalizedText style={styles.refillEvent}>
            ✨{t("Index.daily_refill_event")} ✨
          </LocalizedText>
        <View style={styles.refillPillRow}>
            <LocalizedText style={styles.refillPillLabel}>
              {t("Index.daily_refill_old")}
            </LocalizedText>
            <LocalizedText style={styles.refillPillHighlight}>
              {t("Index.daily_refill_new")}
            </LocalizedText>
        </View>
          <View style={styles.eventRow}>
            <LocalizedText style={styles.eventLabel}>{t("Index.launch_event")}</LocalizedText>
            <LocalizedText style={styles.eventPeriod}>{t("Index.event_period")}</LocalizedText>
          </View>
        </View>
        </View>
      </View>

      <View style={styles.spreadSection}>
        <View style={styles.spreadGrid}>
          {spread.map((card, index) => (
            <HomeSpreadCard
              key={`${card.number}-${card.name_en}`}
              name={getLocalizedTarotCardName(card, locale)}
              imageUrl={card.image_url}
              style={spreadCardVariants[index]}
            />
          ))}
        </View>
      </View>

      <AppFooter />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "relative",
    paddingTop: spacing["4xl"],
    paddingBottom: spacing["2xl"],
    justifyContent: "space-between", // 웹: min-h + justify-between → topGroup 상단, spreadSection 중간, Footer 하단
  },
  topGroup: {
    width: "100%",
    alignItems: "center",
    gap: spacing["2xl"],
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
    alignItems: "center",
    gap: spacing.lg,
  },
  logoImage: {
    width: "100%",
    maxWidth: 320,
    height: 80,
  },
  intro: {
    color: "rgba(248,246,255,0.8)",
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "500",
    textAlign: "center",
  },
  emphasis: {
    color: colors.accent,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
    textAlign: "center",
  },
  description: {
    maxWidth: 360,
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  actionGroup: {
    width: "100%",
    alignItems: "center",
    gap: spacing.lg,
  },
  primaryAction: {
    alignSelf: "stretch",
    minHeight: 62,
    borderRadius: radius.full,
    shadowColor: colors.text,
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 4,
  },
  primaryActionLabel: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "700",
    letterSpacing: 0,
  },
  yearlyLink: {
    minHeight: 28,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderRadius: 0,
    borderColor: "transparent",
  },
  yearlyLinkLabel: {
    color: colors.mutedText,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
  },
  luckyLink: {
    minHeight: 28,
    paddingHorizontal: 0,
    paddingVertical: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
    borderRadius: 0,
    borderColor: "transparent",
  },
  luckyLinkLabel: {
    color: colors.accent,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
  },
  refillBanner: {
    alignSelf: "center",
    alignItems: "center",
    gap: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(212,166,74,0.5)",
    backgroundColor: "rgba(212,166,74,0.22)",
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    shadowColor: colors.accent,
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 4,
  },
  refillEvent: {
    color: colors.accent,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  refillPillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  refillPillLabel: {
    color: "rgba(173,165,191,0.6)",
    fontSize: 12,
    lineHeight: 16,
    textDecorationLine: "line-through",
  },
  refillPillHighlight: {
    color: colors.accent,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  eventLabel: {
    color: "rgba(212,166,74,0.8)",
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "700",
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  eventPeriod: {
    color: "rgba(212,166,74,0.72)",
    fontSize: 9,
    lineHeight: 12,
    fontWeight: "500",
  },
  spreadSection: {
    width: "100%",
    height: 132,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  spreadGrid: {
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "center",
    opacity: 0.8,
  },
  spreadCardShell: {
    width: 76,
    alignItems: "center",
  },
  spreadImageFrame: {
    width: 76,
    aspectRatio: 2 / 3.5,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    backgroundColor: colors.surface,
    shadowColor: "#000000",
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 8,
  },
  spreadImage: {
    width: "100%",
    height: "100%",
  },
  spreadCard0: {
    transform: [{ rotate: "-25deg" }, { translateX: -24 }, { translateY: 16 }],
  },
  spreadCard1: {
    transform: [{ rotate: "-10deg" }, { translateX: -8 }],
  },
  spreadCard2: {
    transform: [{ rotate: "10deg" }, { translateX: 8 }],
  },
  spreadCard3: {
    transform: [{ rotate: "25deg" }, { translateX: 24 }, { translateY: 16 }],
  },
});

const spreadCardVariants = [
  styles.spreadCard0,
  styles.spreadCard1,
  styles.spreadCard2,
  styles.spreadCard3,
] as const;

export default HomeScreen;
