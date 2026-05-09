import { forwardRef, type ElementRef } from "react";
import { StyleSheet, TextInput, type TextInputProps, type StyleProp, type TextStyle } from "react-native";

import { colors, radius, spacing, typography } from "../../theme";

type InputProps = TextInputProps & {
  style?: StyleProp<TextStyle>;
};

export const Input = forwardRef<ElementRef<typeof TextInput>, InputProps>(function Input(
  { style, placeholderTextColor = colors.mutedText, selectionColor = colors.accent, ...props },
  ref,
) {
  return (
    <TextInput
      ref={ref}
      placeholderTextColor={placeholderTextColor}
      selectionColor={selectionColor}
      style={[styles.input, style]}
      {...props}
    />
  );
});

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.surfaceMuted,
    color: colors.text,
    fontFamily: typography.fontFamily.default,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    fontWeight: typography.body.fontWeight,
  },
});
