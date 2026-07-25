import type { PressableProps, StyleProp, TextStyle, ViewStyle } from "react-native";
import { Pressable, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { colors, radius, spacing, typography } from "../../theme";
import { LocalizedText } from "./localized-text";

type ButtonVariant = "primary" | "secondary" | "ghost" | "light";
type ButtonText = string | number;

type ButtonProps = Omit<PressableProps, "style" | "children"> & {
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  children: ButtonText;
};

const variantStyles: Record<ButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: "transparent",
    borderColor: colors.primaryBorder,
  },
  secondary: {
    backgroundColor: "transparent",
    borderColor: colors.accent,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: colors.borderSoft,
  },
  light: {
    backgroundColor: colors.text,
    borderColor: colors.text,
  },
};

const variantLabelStyles: Record<ButtonVariant, TextStyle> = {
  primary: {
    color: colors.text,
  },
  secondary: {
    color: colors.accent,
  },
  ghost: {
    color: colors.accent,
  },
  light: {
    color: "#05040a",
  },
};

export function Button({
  children,
  variant = "primary",
  style,
  labelStyle,
  ...props
}: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: colors.accentSoft }}
      style={[styles.base, variantStyles[variant], style]}
      {...props}
    >
      {variant === "primary" ? (
        <LinearGradient
          colors={[colors.primaryGradientStart, colors.primaryGradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <LocalizedText style={[styles.label, variantLabelStyles[variant], labelStyle]}>
              {children}
            </LocalizedText>
          </View>
        </LinearGradient>
      ) : (
        <LocalizedText style={[styles.label, variantLabelStyles[variant], labelStyle]}>{children}</LocalizedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.sm,
    overflow: "hidden",
  },
  gradient: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: typography.fontFamily.default,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.caption.lineHeight,
    fontWeight: "600",
    letterSpacing: typography.caption.letterSpacing,
  },
});
