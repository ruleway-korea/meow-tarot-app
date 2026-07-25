import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, Animated, Easing, Image, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { TalismanSlider } from "../../components/talisman-slider";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { shareTalismanUrl } from "../../lib/talisman/share";
import { aiApi } from "../../services/ai-api";
import { authService } from "../../services/auth-service";
import { creditService, type UserCredits } from "../../services/credit-service";
import { useAuthStore } from "../../stores/auth-store";
import { TALISMAN_GENERATION_COST } from "../../constants/credit-costs";
import { CreditControl } from "../../components/credit-control";
import { colors, radius, spacing, typography } from "../../theme";

const talismanCatImage = require("../../../assets/images/talisman-cat.png");
const GOLD = "#D4AF37";

function CatImageWithSpinner() {
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 8000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <View style={catStyles.outer}>
      {/* Pulse glow */}
      <View style={catStyles.glow} />
      {/* Dashed spinning border (web: animate-spin-slow border-dashed) */}
      <Animated.View style={[catStyles.dashedBorder, { transform: [{ rotate }] }]} />
      {/* Solid inner frame with image */}
      <View style={catStyles.frame}>
        <Image source={talismanCatImage} style={catStyles.img} resizeMode="cover" accessibilityLabel="Mystical Fortune Teller Cat" />
        <View style={catStyles.overlay} />
      </View>
    </View>
  );
}
const catStyles = StyleSheet.create({
  outer:        { alignItems: "center", justifyContent: "center", width: 136, height: 136, marginBottom: 8 },
  glow:         { position: "absolute", inset: 0, borderRadius: 16, backgroundColor: `${GOLD}33` } as any,
  dashedBorder: { position: "absolute", top: -4, left: -4, right: -4, bottom: -4, borderRadius: 20, borderWidth: 1, borderStyle: "dashed", borderColor: `${GOLD}4D` },
  frame:        { width: 128, height: 128, borderRadius: 16, overflow: "hidden", borderWidth: 2, borderColor: `${GOLD}80` },
  img:          { width: "100%", height: "100%" },
  overlay:      { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: 16, backgroundColor: "transparent" },
});

function buildSigil(prompt: string) {
  const normalized = prompt.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!normalized) return "MIO";
  return normalized.slice(0, 6);
}

type TalismanResult = {
  imageUrl: string;
  title: string;
  explanation: string;
};

export function TalismanScreen() {
  const locale = getCurrentLocale();
  const router = useRouter();
  const { session, user } = useAuthStore();
  const [prompt, setPrompt] = useState("");
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [isLoadingCredits, setIsLoadingCredits] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [talismanData, setTalismanData] = useState<TalismanResult | null>(null);
  const sigil = buildSigil(prompt);

  const totalCredits = (credits?.free_credits ?? 0) + (credits?.paid_credits ?? 0);
  const hasEnough = totalCredits >= TALISMAN_GENERATION_COST;

  useEffect(() => {
    async function fetchCredits() {
      try {
        setIsLoadingCredits(true);
        const user = await authService.getUser();
        const userId = user && typeof user.id === "string" ? user.id : undefined;
        const guestId = userId ? undefined : await authService.getGuestId();
        const c = await creditService.getCredits({ userId, guestId });
        setCredits(c);
      } catch {
        setCredits(null);
      } finally {
        setIsLoadingCredits(false);
      }
    }
    fetchCredits();
  }, [session]);

  const buttonLabel = useMemo(() => {
    if (!isLoadingCredits && hasEnough) return t("Talisman.generate_button");
    return t("Talisman.insufficient_credits");
  }, [isLoadingCredits, hasEnough, locale]);

  async function handleGenerate() {
    if (!prompt.trim() || !hasEnough || isGenerating) return;

    setIsGenerating(true);
    setTalismanData(null);

    try {
      const identifier = await resolveCreditIdentifier(user);
      const currentCredits = await creditService.getCredits(identifier);
      if (currentCredits.free_credits + currentCredits.paid_credits < TALISMAN_GENERATION_COST) {
        Alert.alert(t("Talisman.insufficient_credits", "Insufficient credits"));
        return;
      }

      if (!aiApi.isConfigured()) {
        setTalismanData({
          imageUrl: "",
          title: t("Talisman.result_title", "Your Talisman"),
          explanation: prompt.trim(),
        });
        return;
      }

      const data = await aiApi.generateTalisman({
        type: "standalone",
        seedText: prompt.trim(),
        locale,
        identifier,
      });

      await creditService.useCredits(identifier, TALISMAN_GENERATION_COST, "talisman");
      const refreshed = await creditService.getCredits(identifier);
      setCredits(refreshed);

      setTalismanData({
        imageUrl: data.imageUrl,
        title: data.title || t("Talisman.result_title", "Your Talisman"),
        explanation: data.explanation || prompt.trim(),
      });
    } catch (error) {
      Alert.alert(
        t("Common.error", "Error"),
        error instanceof Error ? error.message : t("Talisman.error_fail", "Generation failed"),
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Screen contentStyle={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <LocalizedText style={styles.title}>{t("Talisman.title")}</LocalizedText>
        <LocalizedText muted style={styles.subtitle}>
          {t("Talisman.subtitle")}
        </LocalizedText>
      </View>

      {/* Glass card / result */}
      {!talismanData ? (
        <Card style={styles.glassCard}>
          {isGenerating ? (
            <View style={styles.generatingRow}>
              <ActivityIndicator color={GOLD} size="large" />
              <LocalizedText style={styles.generatingText}>{t("Talisman.loading_creating", "Creating your talisman...")}</LocalizedText>
            </View>
          ) : (
            <>
              <CatImageWithSpinner />
              <LocalizedText style={styles.question}>{t("Talisman.prompt_question")}</LocalizedText>
              <TextInput
                accessibilityLabel={t("Talisman.input_placeholder")}
                placeholder={t("Talisman.input_placeholder")}
                placeholderTextColor={colors.mutedText}
                value={prompt}
                onChangeText={setPrompt}
                multiline
                style={styles.input}
              />
              <Button disabled={!prompt.trim() || !hasEnough || isLoadingCredits || isGenerating} onPress={handleGenerate}>
                {buttonLabel}
              </Button>
              <CreditControl
                freeCredits={credits?.free_credits ?? 0}
                paidCredits={credits?.paid_credits ?? 0}
                onRecharge={() => router.push("/pricing")}
                onAdRefill={async () => {
                  try {
                    const identifier = await resolveCreditIdentifier(user);
                    await creditService.earnCreditsByAd(identifier);
                    const refreshed = await creditService.getCredits(identifier);
                    setCredits(refreshed);
                  } catch {
                    Alert.alert(t("Common.error", "Error"), t("Toast.credit_refill_fail", "충전 실패"));
                  }
                }}
                style={styles.creditControl}
              />
            </>
          )}
        </Card>
      ) : (
        <Card style={styles.previewCard}>
          <LocalizedText muted>{t("Talisman.result_title")}</LocalizedText>
          {talismanData.imageUrl ? (
            <Image source={{ uri: talismanData.imageUrl }} style={styles.resultImage} resizeMode="contain" />
          ) : (
            <View style={styles.sigilShell}>
              <LocalizedText style={styles.sigilText}>{sigil}</LocalizedText>
            </View>
          )}
          <LocalizedText style={styles.resultTitle}>{talismanData.title}</LocalizedText>
          <LocalizedText style={styles.resultExplanation}>{talismanData.explanation}</LocalizedText>
          {talismanData.imageUrl ? (
            <Button
              variant="secondary"
              onPress={() => shareTalismanUrl(talismanData.imageUrl, talismanData.title, talismanData.explanation)}
            >
              {t("Common.share", "공유하기")}
            </Button>
          ) : null}
          <Button variant="secondary" onPress={() => { setTalismanData(null); setPrompt(""); }}>
            {t("Talisman.create_another", "Create Another")}
          </Button>
        </Card>
      )}

      {/* disclaimer: 웹과 동일하게 glass card 외부에 배치 (mt-12 = 48px) */}
      <View style={styles.disclaimerOuter}>
        <LocalizedText muted style={styles.disclaimer}>
          *{t("Talisman.disclaimer")}
        </LocalizedText>
      </View>

      {/* Result preview removed — shown above when talismanData exists */}

      {/* Sample Talismans - 웹과 동일하게 하단에 표시 */}
      <View style={styles.sampleSection}>
        <LocalizedText style={styles.sampleLabel}>SAMPLE TALISMANS</LocalizedText>
        <TalismanSlider />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["2xl"],
    gap: spacing.lg,
  },
  header: {
    alignItems: "center",
    gap: spacing.xs,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: GOLD,
    letterSpacing: 3,
    textTransform: "uppercase",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 10,
    letterSpacing: 3,
    textTransform: "uppercase",
    textAlign: "center",
    color: colors.mutedText,
  },
  glassCard: {
    alignItems: "center",
    gap: spacing.xl,         // web: space-y-6 = 24px gap
    padding: spacing["2xl"], // web: p-8 = 32px padding
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(255,255,255,0.12)",
  },
  catImageOuter: {
    alignItems: "center",
    justifyContent: "center",
    width: 128,
    height: 128,
    marginBottom: spacing.sm,
  },
  catImageGlow: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.lg,
    backgroundColor: `${GOLD}33`,
    opacity: 0.7,
  },
  catImageFrame: {
    width: 128,
    height: 128,
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: `${GOLD}80`,
  },
  catImage: {
    width: "100%",
    height: "100%",
  },
  question: {
    fontSize: 16,
    fontWeight: "500",
    color: colors.text,
    textAlign: "center",
  },
  input: {
    width: "100%",
    minHeight: 120,          // web: height 120px
    borderRadius: radius.md, // web: border-radius 12px
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",  // web: border-white/30
    backgroundColor: "rgba(0,0,0,0.3)",    // web: bg-black/30
    color: colors.text,
    paddingHorizontal: spacing.lg, // web: padding 1rem = 16px
    paddingVertical: spacing.lg,   // web: padding 1rem = 16px
    fontFamily: typography.fontFamily.default,
    textAlignVertical: "top",
    textAlign: "center",
  },
  creditControl: {
    alignSelf: "stretch",
  },
  disclaimerOuter: {
    marginTop: spacing["2xl"],  // screen gap(16) + 32 = 48px ≈ web mt-12 = 48px
    alignItems: "center",
    paddingHorizontal: spacing.xl,
  },
  disclaimer: {
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center",
    fontStyle: "italic",        // web: italic
    color: "rgba(173,165,191,0.5)",
  },
  previewCard: {
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surfaceAlt,
    padding: spacing.xl,
  },
  generatingRow: {
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing["2xl"],
  },
  generatingText: {
    color: colors.mutedText,
    fontSize: 14,
  },
  resultImage: {
    width: 240,
    height: 240,
    borderRadius: radius.lg,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: GOLD,
    textAlign: "center",
  },
  resultExplanation: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
    textAlign: "center",
  },
  sigilShell: {
    alignSelf: "center",
    width: 180,
    height: 180,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.backgroundElevated,
  },
  sigilText: {
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: 4,
    color: colors.accent,
    fontFamily: typography.monoFontFamily.default,
  },
  sampleSection: {
    width: "100%",
    marginTop: spacing.lg,  // screen gap(16) + 16 = 32px ≈ web mt-8 = 32px
    gap: spacing.sm,
    alignItems: "center",
  },
  sampleLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: `${colors.accent}99`,
    letterSpacing: 3,
    textTransform: "uppercase",
    textAlign: "center",
  },
});

export default TalismanScreen;
