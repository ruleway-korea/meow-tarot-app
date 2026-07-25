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
  "app/reading/yearly.tsx",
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
  "reading/yearly",
  "pricing/index",
  "history/[sessionId]",
  "talisman/index",
  "encyclopedia/index",
  "legal/terms",
  "legal/privacy",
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
    // Tabs component with headerShown: false
    expect(tabsLayout).toContain("headerShown: false");
    // Custom tab bar is implemented in src/components/custom-tab-bar.tsx
    const customTabBar = read("src/components/custom-tab-bar.tsx");
    // Custom tab bar has the 5 nav items
    expect(customTabBar).toContain("/encyclopedia");
    expect(customTabBar).toContain("/reading/theme");
    expect(customTabBar).toContain("/talisman");
    expect(customTabBar).toContain("/my");
  });

  it("does not expose placeholder route scaffolds for legal screens", () => {
    expect(read("app/legal/terms.tsx")).toContain("LegalScreen");
    expect(read("app/legal/privacy.tsx")).toContain("LegalScreen");
    expect(read("app/legal/terms.tsx")).not.toContain("RoutePlaceholder");
    expect(read("app/legal/privacy.tsx")).not.toContain("RoutePlaceholder");
  });
});
