import { describe, expect, it } from "vitest";

import { colors, radius, shadows, spacing, typography } from "../../src/theme";

describe("theme tokens", () => {
  it("re-exports the shared token groups with the approved cosmic glass palette", () => {
    expect(Object.keys(colors)).toEqual(
      expect.arrayContaining([
        "background",
        "backgroundElevated",
        "surface",
        "surfaceAlt",
        "surfaceMuted",
        "border",
        "borderSoft",
        "text",
        "mutedText",
        "accent",
        "accentSoft",
        "primaryGradientStart",
        "primaryGradientEnd",
        "primaryBorder",
        "nebulaPurple",
        "nebulaBlue",
        "nebulaBlueSoft",
        "danger",
        "success",
      ]),
    );

    expect(colors).toMatchObject({
      background: "#05040a",
      backgroundElevated: "#0d0b14",
      surface: "rgba(19, 17, 30, 0.78)",
      surfaceAlt: "rgba(30, 24, 44, 0.82)",
      surfaceMuted: "rgba(17, 15, 26, 0.9)",
      border: "rgba(165, 141, 214, 0.18)",
      borderSoft: "rgba(114, 173, 255, 0.12)",
      text: "#f8f6ff",
      mutedText: "#ada5bf",
      accent: "#d4a64a",
      accentSoft: "rgba(212, 166, 74, 0.18)",
      primaryGradientStart: "#430d4b",
      primaryGradientEnd: "#7e22ce",
      primaryBorder: "rgba(255, 255, 255, 0.2)",
      nebulaPurple: "#9a7bd8",
      nebulaBlue: "#72adff",
      nebulaBlueSoft: "rgba(114, 173, 255, 0.16)",
      danger: "#ff6b6b",
      success: "#64d2a4",
    });

    expect(Object.keys(spacing)).toEqual(
      expect.arrayContaining(["none", "xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"]),
    );

    expect(spacing).toMatchObject({
      none: 0,
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      "2xl": 32,
      "3xl": 48,
      "4xl": 64,
    });

    expect(Object.keys(typography)).toEqual(
      expect.arrayContaining(["fontFamily", "monoFontFamily", "display", "title", "body", "caption"]),
    );

    expect(typography).toMatchObject({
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
    });

    expect(Object.keys(radius)).toEqual(expect.arrayContaining(["xs", "sm", "md", "lg", "xl", "full"]));

    expect(radius).toMatchObject({
      xs: 5,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      full: 9999,
    });

    expect(shadows.card).toMatchObject({
      shadowColor: "rgba(212, 166, 74, 0.24)",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.24,
      shadowRadius: 18,
      elevation: 6,
      boxShadow:
        "0px 8px 18px rgba(5, 4, 10, 0.36), 0px 0px 28px rgba(212, 166, 74, 0.14)",
    });

    expect(shadows.overlay).toMatchObject({
      shadowColor: "#05040a",
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 0.42,
      shadowRadius: 34,
      elevation: 10,
      boxShadow:
        "0px 18px 34px rgba(5, 4, 10, 0.42), 0px 0px 40px rgba(154, 123, 216, 0.12)",
    });

    expect(colors.background).not.toBe("");
    expect(typography.fontFamily.default).toBe("System");
  });
});
