import { useState } from "react";
import { Linking, Pressable, StyleSheet, View } from "react-native";

import { LocalizedText } from "./primitives/localized-text";
import { TalismanSlider } from "./talisman-slider";
import { getCurrentLocale, t } from "../lib/i18n/runtime";
import { colors, spacing } from "../theme";

const legalLinks = {
  ko: {
    terms: "https://meow-tarot.app/ko/terms",
    privacy: "https://meow-tarot.app/ko/privacy",
  },
  en: {
    terms: "https://meow-tarot.app/en/terms",
    privacy: "https://meow-tarot.app/en/privacy",
  },
  vi: {
    terms: "https://meow-tarot.app/vi/terms",
    privacy: "https://meow-tarot.app/vi/privacy",
  },
};

const legalLabels = {
  ko: { terms: "이용약관", privacy: "개인정보처리방침" },
  en: { terms: "Terms of Service", privacy: "Privacy Policy" },
  vi: { terms: "Điều khoản", privacy: "Quyền riêng tư" },
} as const;

export function AppFooter() {
  const locale = getCurrentLocale();
  const [serviceOpen, setServiceOpen] = useState(false);
  const [bizOpen, setBizOpen] = useState(false);

  const links = legalLinks[locale] ?? legalLinks.ko;
  const labels = legalLabels[locale] ?? legalLabels.ko;

  return (
    <View style={styles.root}>
      {/* 서비스 상세 안내 */}
      <Pressable style={styles.toggle} onPress={() => setServiceOpen((v) => !v)}>
        <LocalizedText style={styles.toggleLabel}>
          {t("ServiceGuide.title")} {serviceOpen ? "∧" : "∨"}
        </LocalizedText>
      </Pressable>
      {serviceOpen && (
        <View style={styles.panel}>
          <LocalizedText style={styles.panelText}>{t("ServiceGuide.welcome")}</LocalizedText>
          <LocalizedText style={styles.panelText}>{t("ServiceGuide.description")}</LocalizedText>
          {/* 부적 샘플 슬라이더 - 웹 Footer와 동일 */}
          <TalismanSlider />
        </View>
      )}

      {/* 이용약관 / 개인정보처리방침 */}
      <View style={styles.legalRow}>
        <Pressable onPress={() => Linking.openURL(links.terms)}>
          <LocalizedText style={styles.legalLink}>{labels.terms}</LocalizedText>
        </Pressable>
        <LocalizedText style={styles.separator}>|</LocalizedText>
        <Pressable onPress={() => Linking.openURL(links.privacy)}>
          <LocalizedText style={styles.legalLink}>{labels.privacy}</LocalizedText>
        </Pressable>
      </View>

      {/* 사업자 정보 */}
      <Pressable style={styles.toggle} onPress={() => setBizOpen((v) => !v)}>
        <LocalizedText style={styles.toggleLabel}>
          {t("BusinessInfo.title")} {bizOpen ? "∧" : "∨"}
        </LocalizedText>
      </Pressable>
      {bizOpen && (
        <View style={styles.panel}>
          <LocalizedText style={styles.panelText}>{t("BusinessInfo.company_name")}</LocalizedText>
          <LocalizedText style={styles.panelText}>{t("BusinessInfo.ceo")}</LocalizedText>
          <LocalizedText style={styles.panelText}>
            {t("BusinessInfo.registration_number")}
          </LocalizedText>
          <LocalizedText style={styles.panelText}>
            {t("BusinessInfo.mail_order_number")}
          </LocalizedText>
          <LocalizedText style={styles.panelText}>{t("BusinessInfo.address")}</LocalizedText>
          <LocalizedText style={styles.panelText}>{t("BusinessInfo.phone")}</LocalizedText>
          <LocalizedText style={styles.panelText}>{t("BusinessInfo.email")}</LocalizedText>
        </View>
      )}

      {/* Copyright */}
      <LocalizedText style={styles.copyright}>
        © 2026 IT ROUNDER. ALL RIGHTS RESERVED.
      </LocalizedText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    paddingVertical: spacing["2xl"],
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.06)",
    marginTop: spacing.xl,
  },
  toggle: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  toggleLabel: {
    fontSize: 12,
    color: "rgba(173,165,191,0.7)",
    textAlign: "center",
  },
  panel: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
  },
  panelText: {
    fontSize: 11,
    lineHeight: 16,
    color: "rgba(173,165,191,0.6)",
  },
  legalRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  legalLink: {
    fontSize: 12,
    color: "rgba(173,165,191,0.8)",
    textDecorationLine: "underline",
  },
  separator: {
    color: "rgba(173,165,191,0.4)",
    fontSize: 12,
  },
  copyright: {
    fontSize: 10,
    color: "rgba(173,165,191,0.4)",
    letterSpacing: 0.5,
    textAlign: "center",
    marginTop: spacing.sm,
  },
});

export default AppFooter;
