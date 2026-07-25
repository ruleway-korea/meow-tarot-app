import { useMemo, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { colors, radius, spacing, typography } from "../../theme";
import type { ReadingSpread, ReadingThemeId } from "../../types/reading";
import { useReadingStore } from "../../stores/reading-store";

import {
  getThemeDescription,
  getThemeIcon,
  getThemeLabel,
  readingThemes,
} from "./reading-utils";

function ThemeOption({
  themeId,
  selected,
  onPress,
}: {
  themeId: ReadingThemeId;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.themeOption, selected && styles.themeOptionSelected]}
    >
      <LocalizedText style={styles.themeOptionIcon}>{getThemeIcon(themeId)}</LocalizedText>
      <LocalizedText style={[styles.themeOptionTitle, selected && styles.themeOptionTitleSelected]}>
        {getThemeLabel(themeId)}
      </LocalizedText>
    </Pressable>
  );
}

function normalizeThemeSpread(value: string | null | undefined): ReadingSpread {
  return value === "triple" ? "triple" : "single";
}

export function ReadingThemeScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const [selectedThemeId, setSelectedThemeId] = useState<ReadingThemeId>("general");
  const [spread, setSpread] = useState<ReadingSpread>("single");
  const [question, setQuestion] = useState("");

  const themeSummary = useMemo(() => {
    const themeLabel = getThemeLabel(selectedThemeId);
    return {
      label: themeLabel,
      description: getThemeDescription(selectedThemeId),
    };
  }, [selectedThemeId]);

  const handleContinue = () => {
    const store = useReadingStore.getState();
    store.setReadingMode("select");
    store.setThemeId(selectedThemeId);
    store.setSpread(spread);
    store.setQuestion(question.trim());
    store.setSelectedCardIds([]);
    store.setChatMessages([]);
    store.setResultSummary("");

    router.push({
      pathname: "/reading/select",
      params: {
        theme: selectedThemeId,
        spread: normalizeThemeSpread(spread),
        question: question.trim(),
      },
    });
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.backdropGlowOne} />
      <View style={styles.backdropGlowTwo} />

      <View style={styles.heroBlock}>
        <Badge tone="accent" style={styles.badge}>
          {t("ReadingMode.theme_subtitle")}
        </Badge>
        <Heading level={1} style={styles.title}>
          {t("ReadingMode.theme_title")}
        </Heading>
        <LocalizedText muted style={styles.subtitle}>
          {themeSummary.label}
        </LocalizedText>
        <LocalizedText style={styles.intro}>
          {themeSummary.description}
        </LocalizedText>
      </View>

      <Card style={styles.summaryCard} contentStyle={styles.summaryCardContent}>
        <LocalizedText muted style={styles.summaryLabel}>
          {t("ReadingMode.question_prompt").replace("{theme}", themeSummary.label)}
        </LocalizedText>
        <LocalizedText style={styles.summaryQuestion}>
          {question.trim() || t("ReadingMode.question_placeholder")}
        </LocalizedText>
      </Card>

      <View style={styles.themeGrid}>
        {readingThemes.map((theme) => (
          <ThemeOption
            key={theme.id}
            themeId={theme.id}
            selected={selectedThemeId === theme.id}
            onPress={() => setSelectedThemeId(theme.id)}
          />
        ))}
      </View>

      <Card style={styles.inputCard} contentStyle={styles.inputCardContent}>
        <LocalizedText muted style={styles.inputLabel}>
          {t("ReadingMode.question_placeholder")}
        </LocalizedText>
        <TextInput
          accessibilityLabel={t("ReadingMode.question_placeholder")}
          placeholder={locale === "ko" ? t("ReadingMode.question_placeholder") : t("ReadingMode.question_placeholder")}
          placeholderTextColor={colors.mutedText}
          value={question}
          onChangeText={setQuestion}
          multiline
          style={styles.input}
        />
      </Card>

      <Card style={styles.spreadCard} contentStyle={styles.spreadCardContent}>
        <View style={styles.spreadHeader}>
          <Heading level={3} style={styles.spreadTitle}>
            {t("ReadingMode.three_card")}
          </Heading>
          <LocalizedText muted style={styles.spreadDescription}>
            {t("ReadingMode.three_desc")}
          </LocalizedText>
        </View>
        <View style={styles.spreadRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSpread("single")}
            style={[styles.spreadOption, spread === "single" && styles.spreadOptionSelected]}
          >
            <LocalizedText style={[styles.spreadOptionTitle, spread === "single" && styles.spreadOptionTitleSelected]}>
              {t("ReadingMode.single_card")}
            </LocalizedText>
            <LocalizedText style={[styles.spreadOptionDescription, spread === "single" && styles.spreadOptionTitleSelected]}>
              {t("ReadingMode.single_desc")}
            </LocalizedText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSpread("triple")}
            style={[styles.spreadOption, spread === "triple" && styles.spreadOptionSelected]}
          >
            <LocalizedText style={[styles.spreadOptionTitle, spread === "triple" && styles.spreadOptionTitleSelected]}>
              {t("ReadingMode.three_card")}
            </LocalizedText>
            <LocalizedText style={[styles.spreadOptionDescription, spread === "triple" && styles.spreadOptionTitleSelected]}>
              {t("ReadingMode.three_desc")}
            </LocalizedText>
          </Pressable>
        </View>
      </Card>

      <Button onPress={handleContinue} style={styles.primaryAction}>
        {spread === "single" ? t("ReadingMode.reveal_card") : t("ReadingMode.unlock_reading")}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "relative",
    gap: spacing.lg,
    paddingTop: spacing["2xl"],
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
  heroBlock: {
    gap: spacing.sm,
  },
  badge: {
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    maxWidth: 320,
    color: "#D4AF37",        // web: gold-text
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  subtitle: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  intro: {
    color: colors.mutedText,
  },
  summaryCard: {
    backgroundColor: colors.surfaceAlt,
  },
  summaryCardContent: {
    gap: spacing.xs,
  },
  summaryLabel: {
    textTransform: "uppercase",
    letterSpacing: 1.1,
  },
  summaryQuestion: {
    fontSize: 18,
    lineHeight: 24,
    color: colors.text,
  },
  themeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,  // web: gap-3 = 12px
  },
  themeOption: {
    flexBasis: "30%",    // web: grid-cols-3 → 3열 레이아웃
    flexGrow: 1,
    borderRadius: radius.lg,   // web: glass-card = border-radius 16px
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",  // web: glass-card border
    backgroundColor: "rgba(255,255,255,0.05)", // web: glass-card bg
    padding: spacing.lg,       // web: p-4 = 16px
    gap: spacing.sm,           // web: gap-2 = 8px
    alignItems: "center",      // web: flex flex-col items-center
  },
  themeOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: "rgba(109,40,217,0.3)", // web: bg-[--mystic-purple]/30
  },
  themeOptionIcon: {
    fontSize: 24,              // web: text-2xl = 24px
    lineHeight: 30,
    textAlign: "center",
  },
  themeOptionTitle: {
    fontSize: 10,              // web: text-[10px]
    fontWeight: "700",         // web: font-bold
    color: "rgba(173,165,191,0.8)", // web: text-gray-400 inactive
    textTransform: "uppercase", // web: uppercase
    letterSpacing: 0.5,        // web: tracking-wider
    textAlign: "center",
  },
  themeOptionTitleSelected: {
    color: colors.text,         // web: text-white active
  },
  inputCard: {
    backgroundColor: colors.surfaceMuted,
  },
  inputCardContent: {
    gap: spacing.sm,
  },
  inputLabel: {
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontSize: 11,
    lineHeight: 14,
  },
  input: {
    minHeight: 92,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: typography.fontFamily.default,
    textAlignVertical: "top",
  },
  spreadCard: {
    backgroundColor: colors.surfaceAlt,
  },
  spreadCardContent: {
    gap: spacing.md,
  },
  spreadHeader: {
    gap: spacing.xs,
  },
  spreadTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  spreadDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  spreadRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  spreadOption: {
    flex: 1,
    borderRadius: radius.xl,       // web: rounded-xl = 12px
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)", // web: border-white/10
    backgroundColor: "rgba(255,255,255,0.05)", // web: bg-white/5
    padding: spacing.lg,            // web: p-4 = 16px
    gap: spacing.xs,
    alignItems: "center",
  },
  spreadOptionSelected: {
    borderColor: "#D4AF37",
    backgroundColor: "#D4AF37",
  },
  spreadOptionTitle: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
    color: colors.text,
  },
  spreadOptionDescription: {
    fontSize: 10,
    textAlign: "center",
    opacity: 0.7,
    color: colors.mutedText,
  },
  spreadOptionTitleSelected: {
    color: "#000000",   // web: text-black when selected (gold bg)
    opacity: 1,
  },
  primaryAction: {
    marginTop: spacing.xs,
  },
});

export default ReadingThemeScreen;
