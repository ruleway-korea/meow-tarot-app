import { create } from "zustand";

import { authService } from "../services/auth-service";

type AuthStatus = "idle" | "loading" | "authenticated" | "unauthenticated";
type AuthUser = Record<string, unknown> | null;
type AuthSession = {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
};

type AuthState = {
  session: AuthSession | null;
  user: AuthUser;
  status: AuthStatus;
  isHydrating: boolean;
  isSignedIn: boolean;
  restoreSession: () => Promise<AuthSession | null>;
  applySession: (session: AuthSession | null) => void;
  signIn: (credentials: { email: string; password: string }) => Promise<AuthSession | null>;
  signUp: (credentials: { email: string; password: string }) => Promise<AuthSession | null>;
  signOut: () => Promise<void>;
};

let authSubscription: { unsubscribe: () => void } | null = null;

function syncSession(set: (partial: Partial<AuthState>) => void, session: AuthSession | null) {
  set({
    session,
    user: session?.user ?? null,
    isSignedIn: session !== null,
    status: session ? "authenticated" : "unauthenticated",
    isHydrating: false,
  });
}

function ensureAuthSubscription(set: (partial: Partial<AuthState>) => void) {
  if (authSubscription) {
    return;
  }

  const { data } = authService.onAuthStateChange(async (event, session) => {
    syncSession(set, session as AuthSession | null);

    if (event === "SIGNED_IN" && session && typeof session === "object" && "user" in session) {
      const user = (session as { user?: { id?: string } }).user;
      if (user?.id) {
        await authService.handlePostLoginMigration(user.id);
      }
    }
  });

  authSubscription = data.subscription;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  status: "idle",
  isHydrating: false,
  isSignedIn: false,

  restoreSession: async () => {
    set({ isHydrating: true, status: "loading" });
    ensureAuthSubscription(set);

    const session = await authService.getSession();
    syncSession(set, session as AuthSession | null);
    return session as AuthSession | null;
  },

  applySession: (session) => {
    ensureAuthSubscription(set);
    syncSession(set, session);
  },

  signIn: async ({ email, password }) => {
    set({ status: "loading", isHydrating: true });
    ensureAuthSubscription(set);

    try {
      const data = await authService.signIn({ email, password });
      const session = (data as { session?: AuthSession | null }).session ?? null;
      syncSession(set, session);
      return session;
    } catch (error) {
      syncSession(set, null);
      throw error;
    }
  },

  signUp: async ({ email, password }) => {
    set({ status: "loading", isHydrating: true });
    ensureAuthSubscription(set);

    try {
      const data = await authService.signUp({ email, password }, "ko");
      const session = (data as { session?: AuthSession | null }).session ?? null;
      syncSession(set, session);
      return session;
    } catch (error) {
      syncSession(set, null);
      throw error;
    }
  },

  signOut: async () => {
    set({ status: "loading" });
    try {
      await authService.signOut();
    } catch (error) {
      set({ status: get().session ? "authenticated" : "unauthenticated", isHydrating: false });
      throw error;
    }

    syncSession(set, null);
  },
}));
