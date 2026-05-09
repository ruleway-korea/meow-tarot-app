import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetItem, mockSetItem, mockGetLocales } = vi.hoisted(() => ({
  mockGetItem: vi.fn(),
  mockSetItem: vi.fn(),
  mockGetLocales: vi.fn(),
}));

vi.mock("expo-localization", () => ({
  getLocales: mockGetLocales,
}));

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: mockGetItem,
    setItem: mockSetItem,
  },
}));

describe("i18n runtime", () => {
  beforeEach(() => {
    vi.resetModules();
    mockGetItem.mockReset();
    mockSetItem.mockReset();
    mockGetLocales.mockReset();
    mockGetLocales.mockReturnValue([{ languageCode: "en" }]);
    mockGetItem.mockResolvedValue(null);
    mockSetItem.mockResolvedValue(undefined);
  });

  it("falls back to the key or provided fallback for missing paths", async () => {
    const { getCurrentLocale, setLocale, t } = await import("../../src/lib/i18n/runtime");

    expect(getCurrentLocale()).toBe("en");
    await setLocale("fr");

    expect(getCurrentLocale()).toBe("en");
    expect(t("Common.back")).toBe("Back");
    expect(t("Common.not_real")).toBe("Common.not_real");
    expect(t("Common.not_real", "fallback value")).toBe("fallback value");
  });

  it("switches between supported locales and resolves localized strings", async () => {
    const { getCurrentLocale, setLocale, t } = await import("../../src/lib/i18n/runtime");
    const { messageCatalogs } = await import("../../src/lib/i18n/messages");

    await setLocale("ko");

    expect(getCurrentLocale()).toBe("ko");
    expect(t("Index.title")).toBe((messageCatalogs.ko as { Index: { title: string } }).Index.title);

    await setLocale("vi");

    expect(getCurrentLocale()).toBe("vi");
    expect(t("Index.title")).toBe((messageCatalogs.vi as { Index: { title: string } }).Index.title);
  });

  it("rolls back locale state if persistence fails", async () => {
    mockSetItem.mockRejectedValueOnce(new Error("storage unavailable"));

    const store = await import("../../src/stores/app-settings-store");
    const initialLocale = store.getLocalePreference();
    let notifications = 0;
    const unsubscribe = store.subscribeLocalePreference(() => {
      notifications += 1;
    });

    await expect(store.setLocalePreference("ko")).rejects.toThrow("storage unavailable");

    expect(store.getLocalePreference()).toBe(initialLocale);
    expect(notifications).toBe(0);
    unsubscribe();
  });
});
