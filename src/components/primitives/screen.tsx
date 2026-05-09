import type { PropsWithChildren } from "react";
import type { Edge } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import { colors, spacing } from "../../theme";

type ScreenProps = PropsWithChildren<
  Omit<ViewProps, "style" | "children"> & {
    edges?: Edge[];
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
  }
>;

export function Screen({ children, edges, style, contentStyle, ...props }: ScreenProps) {
  return (
    <SafeAreaView {...props} edges={edges ?? ["top", "left", "right", "bottom"]} style={[styles.root, style]}>
      <View style={[styles.content, contentStyle]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
});
