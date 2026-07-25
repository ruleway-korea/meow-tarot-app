import type { PropsWithChildren } from "react";
import type { Edge } from "react-native-safe-area-context";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";

import { colors, spacing } from "../../theme";

type ScreenProps = PropsWithChildren<
  Omit<ViewProps, "style" | "children"> & {
    edges?: Edge[];
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
    scrollable?: boolean;
    onScroll?: (event: any) => void;
    scrollEventThrottle?: number;
  }
>;

export function Screen({
  children,
  edges,
  style,
  contentStyle,
  scrollable = true,
  onScroll,
  scrollEventThrottle,
  ...props
}: ScreenProps) {
  return (
    <SafeAreaView {...props} edges={edges ?? ["top", "left", "right", "bottom"]} style={[styles.root, style]}>
      {scrollable ? (
        <ScrollView
          contentContainerStyle={[styles.content, contentStyle]}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.nonScrollContent, contentStyle]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "transparent",
  },
  scroll: {
    flex: 1,
    backgroundColor: "transparent",
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: 100, // custom tab bar height + safe area
    gap: spacing.lg,
  },
  nonScrollContent: {
    flex: 1,
  },
});
