import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "@/components/primitives/button";
import { Heading } from "@/components/primitives/heading";
import { LocalizedText } from "@/components/primitives/localized-text";
import { ModalShell } from "@/components/primitives/modal-shell";
import { getCurrentLocale, t } from "@/lib/i18n/runtime";
import { openWebPayPalCheckout } from "@/services/purchases/web-checkout";
import { colors, radius, spacing } from "@/theme";

type PaymentModalProps = {
  visible: boolean;
  onClose: () => void;
  credits: number;
  amount: number;
  packageId: string;
  onCheckoutOpened?: () => void;
};

export function PaymentModal({
  visible,
  onClose,
  credits,
  amount,
  packageId,
  onCheckoutOpened,
}: PaymentModalProps) {
  const locale = getCurrentLocale();
  const [isOpening, setIsOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenCheckout = async () => {
    setIsOpening(true);
    setError(null);
    try {
      await openWebPayPalCheckout(locale, packageId);
      onCheckoutOpened?.();
    } catch {
      setError(t("Pricing.pay_error"));
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <ModalShell visible={visible} onRequestClose={onClose}>
      <View style={styles.content}>
        <LocalizedText style={styles.icon}>🪙</LocalizedText>
        <Heading level={3} style={styles.title}>
          {credits.toLocaleString()} {t("Pricing.credits")}
        </Heading>
        <LocalizedText style={styles.amount}>${amount}</LocalizedText>

        <LocalizedText muted style={styles.desc}>
          {t("Pricing.payment_web_desc")}
        </LocalizedText>

        <Button disabled={isOpening} onPress={handleOpenCheckout} style={styles.checkoutButton}>
          {isOpening ? t("Pricing.payment_opening") : t("Pricing.payment_open_web")}
        </Button>

        {error ? <LocalizedText style={styles.error}>{error}</LocalizedText> : null}

        <LocalizedText muted style={styles.footer}>
          {t("Pricing.payment_safe_footer")}
        </LocalizedText>

        <Button variant="secondary" onPress={onClose}>
          {t("Common.close", "Close")}
        </Button>
      </View>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    gap: spacing.md,
  },
  icon: {
    fontSize: 42,
    lineHeight: 48,
  },
  title: {
    textAlign: "center",
  },
  amount: {
    color: colors.accent,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    marginBottom: spacing.sm,
  },
  desc: {
    color: "#d9c6ff",
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: spacing.md,
  },
  checkoutButton: {
    alignSelf: "stretch",
    minHeight: 48,
  },
  error: {
    color: "#ff8a8a",
    textAlign: "center",
    fontSize: 12,
  },
  footer: {
    color: "rgba(255,255,255,0.35)",
    fontSize: 10,
    textAlign: "center",
  },
});

export default PaymentModal;
