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
import { normalizeAuthCallbackUrl } from "../../lib/deeplink";
import { useAuthStore } from "../../stores/auth-store";
import { colors, radius, spacing } from "../../theme";

type SearchParams = {
  returnUrl?: string | string[];
};

function firstSearchParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default function SignupScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const { returnUrl: rawReturnUrl } = useLocalSearchParams<SearchParams>();
  const returnUrl = firstSearchParam(rawReturnUrl);
  const signUp = useAuthStore((state) => state.signUp);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!email || !password) {
      setError(t("Signup.error_fail"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("Signup.error_mismatch"));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const session = await signUp({ email, password });

      if (returnUrl && session) {
        router.replace(normalizeAuthCallbackUrl(returnUrl) as Parameters<typeof router.replace>[0]);
        return;
      }

      router.replace({
        pathname: "/auth/login",
        params: returnUrl ? { returnUrl } : undefined,
      });
    } catch {
      setError(t("Signup.error_fail"));
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleLoginLink() {
    router.push({
      pathname: "/auth/login",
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
            {t("Signup.subtitle")}
          </LocalizedText>
          <Heading level={1} style={styles.title}>
            {t("Signup.title")}
          </Heading>
          <LocalizedText muted style={styles.subtext}>
            {t("Signup.check_spam")}
          </LocalizedText>
        </View>

        <View style={styles.form}>
          <View style={styles.fieldBlock}>
            <LocalizedText style={styles.label}>{t("Signup.email_label")}</LocalizedText>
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

          <View style={styles.fieldBlock}>
            <LocalizedText style={styles.label}>{t("Signup.password_label")}</LocalizedText>
            <Input
              autoCapitalize="none"
              autoComplete="new-password"
              onChangeText={setPassword}
              placeholder={t("Signup.password_label")}
              secureTextEntry
              textContentType="newPassword"
              value={password}
            />
          </View>

          <View style={styles.fieldBlock}>
            <LocalizedText style={styles.label}>{t("Signup.confirm_password_label")}</LocalizedText>
            <Input
              autoCapitalize="none"
              autoComplete="new-password"
              onChangeText={setConfirmPassword}
              placeholder={t("Signup.confirm_password_label")}
              secureTextEntry
              textContentType="newPassword"
              value={confirmPassword}
            />
          </View>

          {error ? <LocalizedText style={styles.error}>{error}</LocalizedText> : null}

          <Button onPress={handleSubmit} style={styles.primaryAction}>
            {isSubmitting ? t("Signup.weaving_fate") : t("Signup.signup_button")}
          </Button>

          <View style={styles.linkRow}>
            <LocalizedText muted style={styles.linkPrompt}>
              {t("Signup.already_account")}
            </LocalizedText>
            <Button labelStyle={styles.linkLabel} onPress={handleLoginLink} variant="ghost">
              {t("Signup.login_here")}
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
  primaryAction: {
    alignSelf: "stretch",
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
