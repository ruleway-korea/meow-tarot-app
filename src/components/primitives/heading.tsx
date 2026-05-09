import type { PropsWithChildren } from "react";
import { StyleSheet, type StyleProp, type TextProps, type TextStyle } from "react-native";

import { colors, typography } from "../../theme";
import { LocalizedText } from "./localized-text";

type HeadingLevel = 1 | 2 | 3 | 4;

type HeadingProps = PropsWithChildren<
  Omit<TextProps, "style" | "children"> & {
  level?: HeadingLevel;
  style?: StyleProp<TextStyle>;
  }
>;

const levelStyles: Record<HeadingLevel, TextStyle> = {
  1: {
    fontSize: typography.display.fontSize,
    lineHeight: typography.display.lineHeight,
    fontWeight: typography.display.fontWeight,
    letterSpacing: typography.display.letterSpacing,
  },
  2: {
    fontSize: typography.title.fontSize,
    lineHeight: typography.title.lineHeight,
    fontWeight: typography.title.fontWeight,
    letterSpacing: typography.title.letterSpacing,
  },
  3: {
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.caption.fontWeight,
    letterSpacing: typography.caption.letterSpacing,
  },
  4: {
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: typography.caption.fontWeight,
    letterSpacing: typography.caption.letterSpacing,
  },
};

export function Heading({ children, level = 2, style, ...props }: HeadingProps) {
  return (
    <LocalizedText {...props} style={[styles.base, levelStyles[level], style]}>
      {children}
    </LocalizedText>
  );
}

const styles = StyleSheet.create({
  base: {
    color: colors.text,
    fontFamily: typography.fontFamily.default,
  },
});
