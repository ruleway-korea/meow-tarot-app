import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { getCurrentLocale } from "../lib/i18n/runtime";
import { colors, spacing, radius } from "../theme";

const creditLabels = {
  ko: { free: "무료", paid: "충전", recharge: "💎 충전하기" },
  en: { free: "FREE", paid: "PAID", recharge: "💎 Recharge" },
  vi: { free: "Miễn phí", paid: "Trả phí", recharge: "💎 Nạp tiền" },
} as const;

interface CreditControlProps {
  freeCredits: number;
  paidCredits: number;
  onRecharge?: () => void;
  onAdRefill?: () => void;
  style?: ViewStyle;
}

const adLabels = {
  ko: "📺 광고 보고 충전",
  en: "📺 Watch ad",
  vi: "📺 Xem quảng cáo",
} as const;

export function CreditControl({
  freeCredits,
  paidCredits,
  onRecharge,
  onAdRefill,
  style,
}: CreditControlProps) {
  const locale = getCurrentLocale();
  const labels = creditLabels[locale] ?? creditLabels.en;
  const adLabel = adLabels[locale] ?? adLabels.en;
  const isEmpty = freeCredits + paidCredits === 0;

  return (
    <View style={[styles.container, isEmpty && styles.containerWarning, style]}>
      <View style={[styles.pill, isEmpty && styles.pillWarning]}>
        <Text style={styles.pillLabel}>{labels.free}</Text>
        <Text style={[styles.pillValue, isEmpty && styles.pillValueWarning]}>
          {freeCredits} 🪙
        </Text>
      </View>

      <View style={[styles.pill, isEmpty && styles.pillWarning]}>
        <Text style={styles.pillLabel}>{labels.paid}</Text>
        <Text style={[styles.pillValue, isEmpty && styles.pillValueWarning]}>
          {paidCredits} 🪙
        </Text>
      </View>

      {onRecharge != null && (
        <TouchableOpacity onPress={onRecharge} activeOpacity={0.8}>
          <LinearGradient
            colors={["#FFD700", "#FFA500"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.rechargeButton}
          >
            <Text style={styles.rechargeText}>{labels.recharge}</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {onAdRefill != null && (
        <TouchableOpacity onPress={onAdRefill} activeOpacity={0.8} style={styles.adButton}>
          <Text style={styles.adText}>{adLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default CreditControl;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    columnGap: 16, // web: gap-x-4 = 16px
    rowGap: 8,     // web: gap-y-2 = 8px
  },
  containerWarning: {},
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,  // gap-1.5 = 6px
    backgroundColor: "rgba(255,255,255,0.05)", // web: bg-white/5
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",     // web: border-white/5
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,  // web: px-2 = 8px
    paddingVertical: 4,             // web: py-1 = 4px
  },
  pillWarning: {},
  pillLabel: {
    color: colors.mutedText,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  pillValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "600",
  },
  pillValueWarning: {
    color: colors.text,
  },
  rechargeButton: {
    borderRadius: radius.full,
    paddingHorizontal: 12,  // web: px-3 = 12px
    paddingVertical: 6,     // web: py-1.5 = 6px
  },
  rechargeText: {
    color: "#000",
    fontSize: 10,    // web: text-[10px]
    fontWeight: "800", // web: font-extrabold
  },
  adButton: {
    borderRadius: radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  adText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: "700",
  },
});
