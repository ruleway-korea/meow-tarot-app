import type { PropsWithChildren } from "react";
import { StyleSheet, Text, type StyleProp, type TextProps, type TextStyle } from "react-native";

import { colors, typography } from "../../theme";

type LocalizedTextProps = PropsWithChildren<
  Omit<TextProps, "style" | "children"> & {
  muted?: boolean;
  style?: StyleProp<TextStyle>;
  }
>;

export function LocalizedText({ children, muted = false, style, ...props }: LocalizedTextProps) {
  return (
    <Text {...props} style={[styles.base, muted && styles.muted, style]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
    fontFamily: typography.fontFamily.default,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.body.fontWeight,
    letterSpacing: typography.body.letterSpacing,
  },
  muted: {
    color: colors.mutedText,
  },
});
