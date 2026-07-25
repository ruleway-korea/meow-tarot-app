import { useRouter, usePathname } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useI18n } from "../lib/i18n/provider";

const GOLD = "#D4AF37";
const BG = "rgba(5,5,16,0.85)";
const BORDER = "rgba(212,166,74,0.5)";

const HIDDEN_ON_PREFIXES = [
  "/reading/chat",
  "/reading/result",
  "/pricing",
  "/my",
  "/auth",
];

const LANGUAGES = [
  { code: "ko", label: "KR", flag: "🇰🇷" },
  { code: "en", label: "EN", flag: "🇺🇸" },
  { code: "vi", label: "VN", flag: "🇻🇳" },
] as const;

const storeLabel: Record<string, string> = {
  ko: "상점",
  en: "Store",
  vi: "Cua hang",
};

export function GlobalHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { locale, setLocale } = useI18n();
  const [langOpen, setLangOpen] = useState(false);

  const hidden = HIDDEN_ON_PREFIXES.some((p) => pathname.startsWith(p));
  if (hidden) return null;

  const currentLang = LANGUAGES.find((l) => l.code === locale) ?? LANGUAGES[0];
  const topPad = Math.max(insets.top, 12);

  const handleLangSelect = async (code: string) => {
    setLangOpen(false);
    await setLocale(code);
  };

  return (
    <>
      <View style={[styles.wrapper, { top: topPad }]} pointerEvents="box-none">
        {/* 상점 (Store) */}
        <Pressable
          style={styles.pill}
          onPress={() => router.push("/pricing")}
        >
          <Text style={styles.pillIcon}>🪙</Text>
          <Text style={styles.pillLabel}>{storeLabel[locale] ?? "상점"}</Text>
        </Pressable>

        {/* 언어 선택기 */}
        <Pressable
          style={styles.pill}
          onPress={() => setLangOpen(true)}
        >
          <Text style={styles.pillIcon}>{currentLang.flag}</Text>
          <Text style={styles.pillLabel}>{currentLang.label}</Text>
          <Text style={[styles.pillLabel, { marginLeft: 2, color: GOLD }]}>▾</Text>
        </Pressable>
      </View>

      {/* 언어 드롭다운 Modal */}
      <Modal
        visible={langOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangOpen(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setLangOpen(false)}>
          <View style={[styles.dropdown, { top: topPad + 44 }]}>
            {LANGUAGES.map((lang) => (
              <Pressable
                key={lang.code}
                style={[styles.dropdownItem, locale === lang.code && styles.dropdownItemActive]}
                onPress={() => handleLangSelect(lang.code)}
              >
                <Text style={styles.dropdownFlag}>{lang.flag}</Text>
                <Text
                  style={[
                    styles.dropdownLabel,
                    locale === lang.code && styles.dropdownLabelActive,
                  ]}
                >
                  {lang.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 50,
    pointerEvents: "box-none",
  } as any,
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: BG,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 14,
    paddingVertical: 7,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  pillIcon: {
    fontSize: 13,
    lineHeight: 16,
  },
  pillLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  // dropdown
  modalBackdrop: {
    flex: 1,
    backgroundColor: "transparent",
  },
  dropdown: {
    position: "absolute",
    right: 20,
    backgroundColor: "#000000",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(212,166,74,0.6)",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 16,
    minWidth: 90,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
    dropdownItemActive: {
    backgroundColor: "#D4AF37",
  },
  dropdownFlag: {
    fontSize: 14,
  },
  dropdownLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  dropdownLabelActive: {
    color: "#000000",
  },
});

export default GlobalHeader;
