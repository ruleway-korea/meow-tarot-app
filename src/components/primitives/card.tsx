import type { PropsWithChildren } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import { colors, radius, spacing, shadows } from "../../theme";

type CardProps = PropsWithChildren<
  Omit<ViewProps, "style" | "children"> & {
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  }
>;

export function Card({ children, style, contentStyle, ...props }: CardProps) {
  return (
    <View {...props} style={[styles.card, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    ...shadows.card,
  },
  content: {
    gap: spacing.md,
    padding: spacing.lg,
  },
});
