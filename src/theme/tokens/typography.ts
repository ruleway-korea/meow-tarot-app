export const typography = {
  fontFamily: {
    default: "System",
    ios: "System",
    android: "sans-serif",
    web: "system-ui",
  },
  monoFontFamily: {
    default: "monospace",
    ios: "Menlo",
    android: "monospace",
    web: "ui-monospace",
  },
  display: {
    fontSize: 64,
    lineHeight: 64,
    fontWeight: "700",
    letterSpacing: -1,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400",
    letterSpacing: 0,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500",
    letterSpacing: 0.1,
  },
} as const;
