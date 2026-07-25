import { beforeEach, describe, expect, it, vi } from "vitest";

const storage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: storage,
}));

describe("secure session storage", () => {
  beforeEach(() => {
    vi.resetModules();
    storage.getItem.mockReset();
    storage.setItem.mockReset();
    storage.removeItem.mockReset();
    vi.unstubAllEnvs();
  });

  it("serializes objects, restores them, and clears them", async () => {
    storage.getItem.mockResolvedValueOnce(JSON.stringify({ access_token: "token-1", user_id: "user-1" }));

    const { createSecureSessionStorage } = await import("../../src/lib/storage/secure-store");

    const sessionStorage = createSecureSessionStorage("meow-tarot.session");

    await expect(sessionStorage.read()).resolves.toEqual({ access_token: "token-1", user_id: "user-1" });

    await sessionStorage.write({ access_token: "token-2", user_id: "user-2" });
    expect(storage.setItem).toHaveBeenCalledWith(
      "meow-tarot.session",
      JSON.stringify({ access_token: "token-2", user_id: "user-2" }),
    );

    await sessionStorage.clear();
    expect(storage.removeItem).toHaveBeenCalledWith("meow-tarot.session");
  });

  it("keeps different storage keys isolated", async () => {
    const storedValues = new Map<string, string>();
    storage.getItem.mockImplementation(async (key: string) => storedValues.get(key) ?? null);
    storage.setItem.mockImplementation(async (key: string, value: string) => {
      storedValues.set(key, value);
    });
    storage.removeItem.mockImplementation(async (key: string) => {
      storedValues.delete(key);
    });

    const { createSecureSessionStorage } = await import("../../src/lib/storage/secure-store");

    const primary = createSecureSessionStorage<{ token: string }>("auth.primary");
    const secondary = createSecureSessionStorage<{ token: string }>("auth.secondary");

    await primary.write({ token: "primary-token" });
    await secondary.write({ token: "secondary-token" });

    await expect(primary.read()).resolves.toEqual({ token: "primary-token" });
    await expect(secondary.read()).resolves.toEqual({ token: "secondary-token" });

    await primary.clear();

    await expect(primary.read()).resolves.toBeNull();
    await expect(secondary.read()).resolves.toEqual({ token: "secondary-token" });
  });

  it("fails closed when Supabase env is missing", async () => {
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_ANON_KEY", "");

    const { isSupabaseConfigured, supabase } = await import("../../src/lib/supabase");

    expect(isSupabaseConfigured()).toBe(false);
    await expect(supabase.auth.getSession()).resolves.toMatchObject({
      data: { session: null },
    });
    await expect(supabase.auth.getUser()).resolves.toMatchObject({
      data: { user: null },
    });
    await expect(supabase.auth.signInWithPassword({ email: "meow@example.com", password: "secret" })).resolves.toMatchObject({
      data: { session: null, user: null },
    });
    await expect(supabase.auth.signUpWithPassword({ email: "meow@example.com", password: "secret" })).resolves.toMatchObject({
      data: { session: null, user: null },
    });
  });

  it("exposes database and rpc methods needed by migrated services", async () => {
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("EXPO_PUBLIC_SUPABASE_ANON_KEY", "");

    const { supabase } = await import("../../src/lib/supabase");

    expect(typeof supabase.from).toBe("function");
    expect(typeof supabase.rpc).toBe("function");
    expect(typeof supabase.storage.from).toBe("function");
  });
});
