import React, { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { MysticalBackground } from "../../components/mystical-background";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { Input } from "../../components/primitives/input";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { t } from "../../lib/i18n/runtime";
import { colors, radius, spacing } from "../../theme";

export function LuckyScreen() {
  const router = useRouter();
  const [wish, setWish] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [charm, setCharm] = useState<string | null>(null);

  const handleGenerate = () => {
    if (!wish.trim()) return;
    setIsGenerating(true);
    // Simulate generation (2 seconds delay)
    setTimeout(() => {
      setCharm("✨ LUCKY MEOW CHARM ✨");
      setIsGenerating(false);
    }, 2000);
  };

  const handleReset = () => {
    setWish("");
    setCharm(null);
  };

  return (
    <View style={styles.container}>
      <MysticalBackground />
      <Screen contentStyle={styles.screen}>
        {/* Header */}
        <View style={styles.header}>
          <Heading level={1} style={styles.title}>
            {t("Lucky.title")}
          </Heading>
          <Text style={styles.subtitle}>
            {t("Lucky.subtitle")}
          </Text>
        </View>

        {/* Content Card */}
        {!charm ? (
          <Card style={styles.card} contentStyle={styles.cardContent}>
            <View style={styles.iconContainer}>
              <Text style={styles.mainIcon}>✨</Text>
            </View>
            
            <Heading level={2} style={styles.prompt}>
              {t("Lucky.prompt_question")}
            </Heading>

            <Input
              value={wish}
              onChangeText={setWish}
              placeholder={t("Lucky.input_placeholder")}
              placeholderTextColor={colors.mutedText}
              style={styles.input}
              editable={!isGenerating}
            />

            <Button
              onPress={handleGenerate}
              disabled={isGenerating || !wish.trim()}
              style={styles.button}
            >
              {isGenerating ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={colors.surface} />
                  <Text style={styles.buttonText}>{t("Lucky.manifesting")}</Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>{t("Lucky.generate_button")}</Text>
              )}
            </Button>
          </Card>
        ) : (
          <View style={styles.resultContainer}>
            <Card style={styles.charmCard} contentStyle={styles.charmCardContent}>
              <View style={styles.charmInner}>
                <Text style={styles.charmCatIcon}>🐱✨</Text>
                <Heading level={2} style={styles.charmCatTitle}>
                  {t("Lucky.charmed_cat")}
                </Heading>
                <Text style={styles.charmQuote}>
                  "{t("Lucky.charmed_quote")}"
                </Text>
              </View>
            </Card>

            <TouchableOpacity
              onPress={handleReset}
              activeOpacity={0.7}
              style={styles.resetButton}
            >
              <Text style={styles.resetButtonText}>
                {t("Lucky.create_another")}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>
            {t("Lucky.disclaimer")}
          </Text>
        </View>
      </Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510",
  },
  screen: {
    flexGrow: 1,
    justifyContent: "space-between",
    paddingBottom: spacing["3xl"],
  },
  header: {
    alignItems: "center",
    marginTop: spacing.xl,
    marginBottom: spacing["2xl"],
  },
  title: {
    color: colors.accent, // Gold text color
    textAlign: "center",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 2,
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(10, 10, 25, 0.6)",
    borderColor: "rgba(212, 175, 55, 0.2)",
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.xl,
  },
  cardContent: {
    alignItems: "center",
    gap: spacing.lg,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surfaceAlt,
    borderColor: "rgba(212, 175, 55, 0.3)",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  mainIcon: {
    fontSize: 36,
  },
  prompt: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "500",
    textAlign: "center",
  },
  input: {
    width: "100%",
    textAlign: "center",
    fontSize: 16,
    color: colors.text,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderColor: "rgba(255, 255, 255, 0.1)",
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  button: {
    width: "100%",
    backgroundColor: colors.accent,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  resultContainer: {
    width: "100%",
    alignItems: "center",
    gap: spacing.lg,
  },
  charmCard: {
    width: "100%",
    aspectRatio: 2 / 3,
    backgroundColor: "transparent",
    borderColor: colors.accent,
    borderWidth: 2,
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  charmCardContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
    backgroundColor: "rgba(26, 26, 46, 0.8)",
  },
  charmInner: {
    alignItems: "center",
    gap: spacing.md,
  },
  charmCatIcon: {
    fontSize: 64,
    marginBottom: spacing.sm,
  },
  charmCatTitle: {
    color: colors.accent,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
  },
  charmQuote: {
    color: "rgba(255, 255, 255, 0.8)",
    fontSize: 14,
    fontStyle: "italic",
    textAlign: "center",
    paddingHorizontal: spacing.md,
  },
  resetButton: {
    paddingVertical: spacing.sm,
  },
  resetButtonText: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  disclaimerContainer: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  disclaimerText: {
    color: "rgba(255, 255, 255, 0.4)",
    fontSize: 10,
    lineHeight: 14,
    textAlign: "center",
  },
});

export default LuckyScreen;
