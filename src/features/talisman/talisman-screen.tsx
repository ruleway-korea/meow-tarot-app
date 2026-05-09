import { useMemo, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { colors, radius, spacing, typography } from "../../theme";

const copy = {
  en: {
    title: "Lucky Charm",
    subtitle: "Craft a talisman for the wish you want to protect.",
    placeholder: "e.g. Calm focus for my next big decision",
    button: "Forge Talisman",
    result: "Your talisman is ready.",
  },
  ko: {
    title: "럭키 참",
    subtitle: "지키고 싶은 소원을 위한 부적을 만들어보세요.",
    placeholder: "예: 다음 중요한 결정을 위한 차분한 집중력",
    button: "부적 만들기",
    result: "당신의 부적이 준비됐어요.",
  },
  vi: {
    title: "Bua ho menh",
    subtitle: "Tao bua ho menh cho dieu uoc ban muon giu gin.",
    placeholder: "Vi du: Su binh tam cho quyet dinh lon sap toi",
    button: "Tao bua ho menh",
    result: "Bua ho menh cua ban da san sang.",
  },
} as const;

function buildSigil(prompt: string) {
  const normalized = prompt.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

  if (!normalized) {
    return "MIO";
  }

  return normalized.slice(0, 6);
}

export function TalismanScreen() {
  const locale = getCurrentLocale();
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const [prompt, setPrompt] = useState("");
  const sigil = buildSigil(prompt);

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{screenCopy.title}</Badge>
        <Heading level={1}>{screenCopy.title}</Heading>
        <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
      </View>

      <TextInput
        accessibilityLabel={screenCopy.placeholder}
        placeholder={screenCopy.placeholder}
        placeholderTextColor={colors.mutedText}
        value={prompt}
        onChangeText={setPrompt}
        multiline
        style={styles.input}
      />

      <Button>{screenCopy.button}</Button>

      <Card style={styles.previewCard}>
        <LocalizedText muted>{screenCopy.result}</LocalizedText>
        <View style={styles.sigilShell}>
          <LocalizedText style={styles.sigilText}>{sigil}</LocalizedText>
        </View>
        <LocalizedText>{prompt.trim() || screenCopy.placeholder}</LocalizedText>
      </Card>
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
  input: {
    minHeight: 104,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: typography.fontFamily.default,
    textAlignVertical: "top",
  },
  previewCard: {
    backgroundColor: colors.surfaceAlt,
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
});

export default TalismanScreen;
