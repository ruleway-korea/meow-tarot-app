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
      <View style={styles.themeOptionIconShell}>
        <LocalizedText style={styles.themeOptionIcon}>{getThemeIcon(themeId)}</LocalizedText>
      </View>
      <Heading level={4} style={styles.themeOptionTitle}>
        {getThemeLabel(themeId)}
      </Heading>
      <LocalizedText muted style={styles.themeOptionDescription}>
        {getThemeDescription(themeId)}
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
            <LocalizedText style={styles.spreadOptionTitle}>{t("ReadingMode.single_card")}</LocalizedText>
            <LocalizedText muted style={styles.spreadOptionDescription}>
              {t("ReadingMode.single_desc")}
            </LocalizedText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSpread("triple")}
            style={[styles.spreadOption, spread === "triple" && styles.spreadOptionSelected]}
          >
            <LocalizedText style={styles.spreadOptionTitle}>{t("ReadingMode.three_card")}</LocalizedText>
            <LocalizedText muted style={styles.spreadOptionDescription}>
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
    fontSize: 34,
    lineHeight: 38,
    maxWidth: 320,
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
    gap: spacing.sm,
  },
  themeOption: {
    flexBasis: "48%",
    flexGrow: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.xs,
  },
  themeOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  themeOptionIconShell: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  themeOptionIcon: {
    color: colors.accent,
    fontSize: 18,
    lineHeight: 22,
    fontFamily: typography.monoFontFamily.default,
  },
  themeOptionTitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  themeOptionDescription: {
    fontSize: 12,
    lineHeight: 16,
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
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.xs,
  },
  spreadOptionSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.backgroundElevated,
  },
  spreadOptionTitle: {
    fontSize: 14,
    lineHeight: 18,
  },
  spreadOptionDescription: {
    fontSize: 12,
    lineHeight: 16,
  },
  primaryAction: {
    marginTop: spacing.xs,
  },
});

export default ReadingThemeScreen;
