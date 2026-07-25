import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

function flattenStyle(style: unknown) {
  if (!style) {
    return {};
  }

  if (!Array.isArray(style)) {
    return style as Record<string, unknown>;
  }

  return style.reduce<Record<string, unknown>>((acc, entry) => {
    if (Array.isArray(entry)) {
      Object.assign(acc, flattenStyle(entry));
    } else if (entry && typeof entry === "object") {
      Object.assign(acc, entry as Record<string, unknown>);
    }
    return acc;
  }, {});
}

function styleSummary(style: unknown) {
  const flat = flattenStyle(style);
  return Object.entries(flat)
    .filter(([, value]) => value !== undefined && typeof value !== "object")
    .map(([key, value]) => `${key}:${String(value)}`)
    .join("|");
}

function createHost(tag: string, role?: string) {
  return function Host({ children, style, testID, accessibilityLabel, accessibilityRole, ...props }: any) {
    return React.createElement(
      tag,
      {
        ...props,
        ...(testID ? { "data-testid": testID } : {}),
        ...(accessibilityLabel ? { "aria-label": accessibilityLabel } : {}),
        ...(accessibilityRole ? { role: accessibilityRole } : role ? { role } : {}),
        "data-style": styleSummary(style),
      },
      children,
    );
  };
}

vi.mock("react-native", () => ({
  View: createHost("div"),
  ScrollView: function ScrollView({ children, contentContainerStyle, ...props }: any) {
    return React.createElement(
      "section",
      {
        ...props,
        "data-scroll-container": "true",
        "data-content-style": styleSummary(contentContainerStyle),
      },
      children,
    );
  },
  Text: createHost("span"),
  TextInput: createHost("input"),
  Pressable: createHost("button", "button"),
  Modal: createHost("dialog"),
  StyleSheet: {
    flatten: flattenStyle,
    create: <T extends Record<string, unknown>>(value: T) => value,
    absoluteFillObject: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },
  },
  Platform: { OS: "web" },
}));

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: createHost("div"),
}));

vi.mock("expo-linear-gradient", () => ({
  LinearGradient: function LinearGradient({ children, colors, style, start, end }: any) {
    return React.createElement(
      "div",
      {
        "data-gradient-colors": Array.isArray(colors) ? colors.join(" -> ") : "",
        "data-gradient-start": start ? `${start.x},${start.y}` : "",
        "data-gradient-end": end ? `${end.x},${end.y}` : "",
        "data-style": styleSummary(style),
      },
      children,
    );
  },
}));

import { colors, radius, spacing, typography } from "../../src/theme";
import { Badge } from "../../src/components/primitives/badge";
import { Button } from "../../src/components/primitives/button";
import { Card } from "../../src/components/primitives/card";
import { Heading } from "../../src/components/primitives/heading";
import { Input } from "../../src/components/primitives/input";
import { LocalizedText } from "../../src/components/primitives/localized-text";
import { ModalShell } from "../../src/components/primitives/modal-shell";
import { Screen } from "../../src/components/primitives/screen";

describe("primitive smoke", () => {
  it("renders the shared primitive layer with the cosmic glass theme contract", () => {
    const markup = renderToStaticMarkup(
      <Screen testID="screen-shell" accessibilityLabel="screen-shell">
        <Card testID="card-shell">
          <Button testID="primary-cta" variant="primary">
            Draw
          </Button>
        </Card>
      </Screen>,
    );

    expect(markup).toContain('data-testid="screen-shell"');
    expect(markup).toContain('data-scroll-container="true"');
    expect(markup).toContain("maxWidth:520");
    expect(markup).toContain('data-testid="card-shell"');
    expect(markup).toContain('data-testid="primary-cta"');
    expect(markup).toContain(`data-gradient-colors="${colors.primaryGradientStart} -&gt; ${colors.primaryGradientEnd}"`);
    expect(markup).toContain("backgroundColor:transparent");
    expect(markup).toContain(`borderColor:${colors.primaryBorder}`);
    expect(markup).toContain(`color:${colors.text}`);
    expect(markup).toContain("fontWeight:600");

    const secondaryMarkup = renderToStaticMarkup(
      <Button variant="secondary" testID="secondary-cta">
        More
      </Button>,
    );

    expect(secondaryMarkup).toContain(`borderRadius:${radius.md}`);
    expect(secondaryMarkup).toContain(`paddingHorizontal:${spacing.xl}`);
    expect(secondaryMarkup).toContain(`paddingVertical:${spacing.md}`);
    expect(secondaryMarkup).toContain(`borderColor:${colors.accent}`);
    expect(secondaryMarkup).toContain(`color:${colors.accent}`);
    expect(secondaryMarkup).toContain("fontWeight:600");

    const inputMarkup = renderToStaticMarkup(<Input testID="input-shell" value="" onChangeText={() => undefined} />);
    expect(inputMarkup).toContain('data-testid="input-shell"');
    expect(inputMarkup).toContain(`borderColor:${colors.borderSoft}`);

    const modalMarkup = renderToStaticMarkup(
      <ModalShell visible testID="modal-shell">
        <LocalizedText>Modal</LocalizedText>
      </ModalShell>,
    );
    expect(modalMarkup).toContain('data-testid="modal-shell"');

    const badgeMarkup = renderToStaticMarkup(
      <Badge testID="badge-shell">
        Live
      </Badge>,
    );
    expect(badgeMarkup).toContain('data-testid="badge-shell"');
    expect(badgeMarkup).toContain(`borderColor:${colors.accent}`);
    expect(badgeMarkup).toContain(`color:${colors.accent}`);

    const headingMarkup = renderToStaticMarkup(
      <Heading level={2} testID="heading-shell">
        Moon
      </Heading>,
    );
    expect(headingMarkup).toContain('data-testid="heading-shell"');
    expect(headingMarkup).toContain(`color:${colors.text}`);

    const localizedTextMarkup = renderToStaticMarkup(
      <LocalizedText testID="text-shell">
        Oráculo
      </LocalizedText>,
    );
    expect(localizedTextMarkup).toContain('data-testid="text-shell"');
    expect(localizedTextMarkup).toContain(`color:${colors.text}`);
  });
});
