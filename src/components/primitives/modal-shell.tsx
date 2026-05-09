import type { PropsWithChildren } from "react";
import { Modal, StyleSheet, View, type ModalProps, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, spacing, shadows } from "../../theme";

type ModalShellProps = PropsWithChildren<
  Omit<ModalProps, "transparent" | "children"> & {
    contentStyle?: StyleProp<ViewStyle>;
  }
>;

export function ModalShell({ children, contentStyle, ...props }: ModalShellProps) {
  return (
    <Modal transparent statusBarTranslucent animationType="fade" {...props}>
      <View style={styles.backdrop}>
        <View pointerEvents="none" style={styles.backdropTint} />
        <View style={[styles.shell, contentStyle]}>{children}</View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: "center",
  },
  backdropTint: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.background,
    opacity: 0.72,
  },
  shell: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.xl,
    padding: spacing.xl,
    ...shadows.overlay,
  },
});
