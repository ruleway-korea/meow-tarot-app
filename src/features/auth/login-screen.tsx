import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { Input } from "../../components/primitives/input";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { useI18n } from "../../lib/i18n";
import { authService } from "../../services";
import { colors, radius, spacing } from "../../theme";

import { getLoginCopy } from "./auth-copy";

type SearchParams = {
  returnUrl?: string | string[];
};

function firstSearchParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default function LoginScreen() {
  const { locale, t } = useI18n();
  const copy = getLoginCopy(locale);
  const router = useRouter();
  const { returnUrl: rawReturnUrl } = useLocalSearchParams<SearchParams>();
  const returnUrl = firstSearchParam(rawReturnUrl);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!email) {
      setError(copy.errorLabel);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const guestId = await authService.getGuestId();
      await authService.signInWithOtp(email, locale, guestId, returnUrl);
      setIsEmailSent(true);
    } catch {
      setError(copy.errorLabel);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSocialLogin(provider: "google" | "facebook") {
    try {
      await authService.signInWithOAuth(provider);
    } catch {
      setError(copy.errorLabel);
    }
  }

  function handleSignupLink() {
    router.push({
      pathname: "/auth/signup",
      params: returnUrl ? { returnUrl } : undefined,
    });
  }

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.glowOne} />
      <View style={styles.glowTwo} />

      <Card style={styles.panel} contentStyle={styles.panelContent}>
        <View style={styles.header}>
          <LocalizedText muted style={styles.eyebrow}>
            {copy.subtitle}
          </LocalizedText>
          <Heading level={1} style={styles.title}>
            {t("Login.title")}
          </Heading>
          <LocalizedText muted style={styles.subtext}>
            {copy.helperText}
          </LocalizedText>
        </View>

        <View style={styles.form}>
          <View style={styles.fieldBlock}>
            <LocalizedText style={styles.label}>{t("Login.email_label")}</LocalizedText>
            <Input
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder={t("Login.email_placeholder")}
              textContentType="emailAddress"
              value={email}
            />
          </View>

          {error ? <LocalizedText style={styles.error}>{error}</LocalizedText> : null}
          {isEmailSent ? <LocalizedText style={styles.notice}>{copy.emailSentLabel}</LocalizedText> : null}

          <Button onPress={handleSubmit} style={styles.primaryAction}>
            {isSubmitting ? copy.submittingLabel : copy.submitLabel}
          </Button>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <LocalizedText muted style={styles.dividerLabel}>
              {copy.dividerLabel}
            </LocalizedText>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.socialRow}>
            <Button onPress={() => handleSocialLogin("google")} style={styles.socialButton} variant="secondary">
              {copy.googleLabel}
            </Button>
            <Button disabled style={styles.socialButton} variant="ghost">
              {`${copy.facebookLabel} · ${copy.comingSoonLabel}`}
            </Button>
          </View>

          <View style={styles.linkRow}>
            <LocalizedText muted style={styles.linkPrompt}>
              {copy.siblingPrompt}
            </LocalizedText>
            <Button labelStyle={styles.linkLabel} onPress={handleSignupLink} variant="ghost">
              {copy.siblingCta}
            </Button>
          </View>
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "relative",
    paddingTop: spacing["2xl"],
  },
  glowOne: {
    position: "absolute",
    top: -60,
    right: -70,
    width: 220,
    height: 220,
    borderRadius: radius.full,
    backgroundColor: colors.nebulaPurple,
    opacity: 0.14,
  },
  glowTwo: {
    position: "absolute",
    left: -90,
    bottom: 20,
    width: 260,
    height: 260,
    borderRadius: radius.full,
    backgroundColor: colors.nebulaBlue,
    opacity: 0.1,
  },
  panel: {
    overflow: "hidden",
  },
  panelContent: {
    gap: spacing.xl,
    backgroundColor: colors.surface,
  },
  header: {
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
  },
  subtext: {
    maxWidth: 320,
    lineHeight: 20,
  },
  form: {
    gap: spacing.lg,
  },
  fieldBlock: {
    gap: spacing.xs,
  },
  label: {
    color: colors.accent,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    lineHeight: 18,
  },
  notice: {
    color: colors.accent,
    fontSize: 13,
    lineHeight: 18,
  },
  primaryAction: {
    alignSelf: "stretch",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerLabel: {
    fontSize: 11,
    lineHeight: 14,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  socialRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  socialButton: {
    flex: 1,
  },
  linkRow: {
    alignItems: "center",
    gap: spacing.xs,
  },
  linkPrompt: {
    textAlign: "center",
  },
  linkLabel: {
    color: colors.accent,
  },
});
