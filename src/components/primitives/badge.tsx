import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from "react-native";

import { colors, radius, spacing, typography } from "../../theme";
import { LocalizedText } from "./localized-text";

type BadgeTone = "accent" | "muted" | "success" | "danger";

type BadgeProps = PropsWithChildren<
  Omit<ViewProps, "style" | "children"> & {
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  }
>;

const toneStyles: Record<BadgeTone, ViewStyle> = {
  accent: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSoft,
  },
  success: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.success,
  },
  danger: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.danger,
  },
};

const toneLabelStyles: Record<BadgeTone, TextStyle> = {
  accent: {
    color: colors.accent,
  },
  muted: {
    color: colors.mutedText,
  },
  success: {
    color: colors.success,
  },
  danger: {
    color: colors.danger,
  },
};

export function Badge({ children, tone = "accent", style, labelStyle, ...props }: BadgeProps) {
  return (
    <View {...props} style={[styles.badge, toneStyles[tone], style]}>
      <LocalizedText style={[styles.label, toneLabelStyles[tone], labelStyle]}>{children}</LocalizedText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  label: {
    fontFamily: typography.fontFamily.default,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: typography.caption.fontWeight,
    letterSpacing: typography.caption.letterSpacing,
  },
});
