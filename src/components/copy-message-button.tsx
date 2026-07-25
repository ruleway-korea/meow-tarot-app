import * as Clipboard from "expo-clipboard";
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import { t } from "../lib/i18n/runtime";
import { colors, spacing } from "../theme";

import { LocalizedText } from "./primitives/localized-text";

type CopyMessageButtonProps = {
  text: string;
  onCopied?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function CopyMessageButton({ text, onCopied, style }: CopyMessageButtonProps) {
  if (!text?.trim()) {
    return null;
  }

  const handleCopy = async () => {
    await Clipboard.setStringAsync(text);
    onCopied?.();
  };

  return (
    <Pressable
      onPress={handleCopy}
      style={[styles.button, style]}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t("Common.save", "Copy")}
    >
      <LocalizedText style={styles.icon}>⧉</LocalizedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: "flex-end",
    padding: spacing.xs,
    marginTop: spacing.xs,
    opacity: 0.7,
  },
  icon: {
    fontSize: 14,
    color: colors.mutedText,
  },
});
