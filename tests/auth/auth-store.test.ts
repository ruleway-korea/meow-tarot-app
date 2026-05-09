import { beforeEach, describe, expect, it, vi } from "vitest";

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getUser: vi.fn(),
  signOut: vi.fn(),
  signInWithPassword: vi.fn(),
  signUpWithPassword: vi.fn(),
  onAuthStateChange: vi.fn(),
}));

vi.mock("../../src/lib/supabase", () => ({
  supabase: {
    auth: authMocks,
  },
}));

describe("auth store", () => {
  beforeEach(() => {
    vi.resetModules();
    authMocks.getSession.mockReset();
    authMocks.getUser.mockReset();
    authMocks.signOut.mockReset();
    authMocks.signInWithPassword.mockReset();
    authMocks.signUpWithPassword.mockReset();
    authMocks.onAuthStateChange.mockReset();
    authMocks.onAuthStateChange.mockReturnValue({
      data: {
        subscription: {
          unsubscribe: vi.fn(),
        },
      },
    });
  });

  it("signs in with password and syncs the session", async () => {
    authMocks.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: "user-1" },
        session: {
          user: { id: "user-1" },
          access_token: "token-1",
          refresh_token: "refresh-1",
        },
      },
      error: null,
    });

    const { useAuthStore } = await import("../../src/stores/auth-store");

    await expect(useAuthStore.getState().signIn({ email: "meow@example.com", password: "secret" })).resolves.toMatchObject({
      user: { id: "user-1" },
      access_token: "token-1",
      refresh_token: "refresh-1",
    });

    expect(authMocks.signInWithPassword).toHaveBeenCalledWith({
      email: "meow@example.com",
      password: "secret",
    });
    expect(useAuthStore.getState().isSignedIn).toBe(true);
    expect(useAuthStore.getState().status).toBe("authenticated");
  });

  it("signs up with password and syncs the returned session", async () => {
    authMocks.signUpWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: "user-2" },
        session: {
          user: { id: "user-2" },
          access_token: "token-2",
          refresh_token: "refresh-2",
        },
      },
      error: null,
    });

    const { useAuthStore } = await import("../../src/stores/auth-store");

    await expect(useAuthStore.getState().signUp({ email: "star@cat.com", password: "moonbeam" })).resolves.toMatchObject({
      user: { id: "user-2" },
      access_token: "token-2",
      refresh_token: "refresh-2",
    });

    expect(authMocks.signUpWithPassword).toHaveBeenCalledWith({
      email: "star@cat.com",
      password: "moonbeam",
    });
    expect(useAuthStore.getState().isSignedIn).toBe(true);
    expect(useAuthStore.getState().status).toBe("authenticated");
  });
});
