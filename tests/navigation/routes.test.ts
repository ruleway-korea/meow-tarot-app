import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const requiredRoutes = [
  "app/_layout.tsx",
  "app/(tabs)/_layout.tsx",
  "app/(tabs)/index.tsx",
  "app/(tabs)/reading/index.tsx",
  "app/(tabs)/history/index.tsx",
  "app/(tabs)/my/index.tsx",
  "app/auth/login.tsx",
  "app/auth/signup.tsx",
  "app/reading/theme.tsx",
  "app/reading/select.tsx",
  "app/reading/chat.tsx",
  "app/reading/result.tsx",
  "app/pricing/index.tsx",
  "app/history/[sessionId].tsx",
  "app/talisman/index.tsx",
  "app/encyclopedia/index.tsx",
  "app/legal/terms.tsx",
  "app/legal/privacy.tsx",
];

const rootRouteScreens = [
  "(tabs)",
  "auth/login",
  "auth/signup",
  "reading/theme",
  "reading/select",
  "reading/chat",
  "reading/result",
  "pricing/index",
  "history/[sessionId]",
  "talisman/index",
  "encyclopedia/index",
  "legal/terms",
  "legal/privacy",
];

const sharedPlaceholderRoutes = [
  "app/legal/terms.tsx",
  "app/legal/privacy.tsx",
];

function read(route: string) {
  return readFileSync(join(process.cwd(), route), "utf8");
}

describe("route structure", () => {
  it("defines the route files required by the migration plan", () => {
    for (const route of requiredRoutes) {
      expect(read(route), route).toMatch(/export\s+(\{\s*)?default/);
    }
  });

  it("defines the top-level stack policy in the root layout", () => {
    const rootLayout = read("app/_layout.tsx");

    for (const screen of rootRouteScreens) {
      expect(rootLayout, screen).toContain(`<Stack.Screen name="${screen}"`);
    }
  });

  it("defines the tab navigator policy in the tabs layout", () => {
    const tabsLayout = read("app/(tabs)/_layout.tsx");

    expect(tabsLayout).toContain('<Tabs screenOptions={{ headerShown: false }}>');
    const tabMatches = Array.from(
      tabsLayout.matchAll(/<Tabs\.Screen name="([^"]+)" options=\{\{ title: "([^"]+)" \}\} \/>/g),
    ) as RegExpMatchArray[];
    const actualTabScreens = Array.from(
      tabMatches,
      (match) => `${match[1]}:${match[2]}`,
    );
    const expectedTabScreens = ["index:Home", "reading:Reading", "history:History", "my:My"];

    expect(actualTabScreens).toEqual(expectedTabScreens);
    expect(actualTabScreens).toHaveLength(4);
  });

  it("uses a shared placeholder scaffold for the remaining bootstrap route screens", () => {
    for (const route of sharedPlaceholderRoutes) {
      expect(read(route), route).toContain("RoutePlaceholder");
    }
  });
});
