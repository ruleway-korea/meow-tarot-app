import { create } from "zustand";

import { supabase } from "../lib/supabase";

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

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    syncSession(set, session);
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

    const { data, error } = await supabase.auth.getSession();

    if (error) {
      syncSession(set, null);
      return null;
    }

    syncSession(set, data.session ?? null);
    return data.session ?? null;
  },

  applySession: (session) => {
    ensureAuthSubscription(set);
    syncSession(set, session);
  },

  signIn: async ({ email, password }) => {
    set({ status: "loading", isHydrating: true });
    ensureAuthSubscription(set);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      syncSession(set, null);
      throw error;
    }

    syncSession(set, data.session ?? null);
    return data.session ?? null;
  },

  signUp: async ({ email, password }) => {
    set({ status: "loading", isHydrating: true });
    ensureAuthSubscription(set);

    const { data, error } = await supabase.auth.signUpWithPassword({ email, password });

    if (error) {
      syncSession(set, null);
      throw error;
    }

    syncSession(set, data.session ?? null);
    return data.session ?? null;
  },

  signOut: async () => {
    set({ status: "loading" });
    const { error } = await supabase.auth.signOut();

    if (error) {
      set({ status: get().session ? "authenticated" : "unauthenticated", isHydrating: false });
      throw error;
    }

    syncSession(set, null);
  },
}));
