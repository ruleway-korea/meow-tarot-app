import { describe, expect, it } from "vitest";

import { supportedLocales } from "../../src/lib/i18n/locales";
import { messageCatalogs } from "../../src/lib/i18n/messages";

function collectSurface(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) {
    const current = prefix ? [`${prefix}[${value.length}]`] : [`[${value.length}]`];
    return current.concat(
      value.flatMap((entry, index) => collectSurface(entry, prefix ? `${prefix}[${index}]` : `[${index}]`)),
    );
  }

  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectSurface(entry, prefix ? `${prefix}.${key}` : key),
    );
  }

  return prefix ? [prefix] : [];
}

const structuralExceptions = new Set([
  "Pricing.coming_soon_title",
  "Pricing.coming_soon_desc",
  "Pricing.coming_soon_hint",
  "Common.go_back",
  "Reading.invalid_mode",
  "Reading.invalid_mode_desc",
  "Result.yearly_monthly_title",
  "Talisman.share_subtitle",
]);

function normalizeSurface(paths: string[]) {
  return paths.filter((path) => !structuralExceptions.has(path)).sort();
}

describe("i18n message catalogs", () => {
  it("ships ko, en, and vi catalogs", () => {
    expect(supportedLocales).toEqual(["ko", "en", "vi"]);
    expect(Object.keys(messageCatalogs).sort()).toEqual(["en", "ko", "vi"]);
  });

  it("preserves structural parity across locales after accounting for known locale-only branches", () => {
    const topLevelKeys = Object.keys(messageCatalogs.en).sort();
    const surfaces = supportedLocales.map((locale) => normalizeSurface(collectSurface(messageCatalogs[locale])));

    expect(topLevelKeys).toEqual(Object.keys(messageCatalogs.ko).sort());
    expect(topLevelKeys).toEqual(Object.keys(messageCatalogs.vi).sort());
    expect(surfaces[0].length).toBeGreaterThan(300);
    expect(surfaces[1]).toEqual(surfaces[0]);
    expect(surfaces[2]).toEqual(surfaces[0]);
    expect(surfaces[0]).toContain("Index.title");
    expect(surfaces[0]).toContain("Metadata.home.title");
    expect(surfaces[0]).toContain("Common.back");
    expect(surfaces[0]).toContain("Reading.months[12]");
    expect(surfaces[0]).toContain("ServiceGuide.sections.ai_chat_desc");
  });
});
