import type { Provider } from "@supabase/supabase-js";

import { getAuthRedirectUrl } from "../lib/auth/redirect-url";
import { supabase } from "../lib/supabase";
import { getPreference, removePreference, setPreference } from "../lib/storage/preferences";

import { creditService } from "./credit-service";

const GUEST_ID_KEY = "tarot_guest_id";

function createUuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `guest-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const authService = {
  async signUp(credentials: { email: string; password: string }, locale = "ko") {
    const { data, error } = await supabase.auth.signUpWithPassword(credentials);
    if (error) throw error;

    if (data.user && typeof data.user === "object" && "id" in data.user) {
      await this.handlePostLoginMigration(String(data.user.id), locale);
    }

    return data;
  },

  async signIn(credentials: { email: string; password: string }) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials);
    if (error) throw error;

    if (data.user && typeof data.user === "object" && "id" in data.user) {
      await this.handlePostLoginMigration(String(data.user.id));
    }

    return data;
  },

  async signInWithOtp(email: string, locale = "ko", guestId?: string, returnUrl?: string) {
    const auth = supabase.auth as typeof supabase.auth & {
      signInWithOtp?: (params: { email: string; options?: Record<string, unknown> }) => Promise<unknown>;
    };

    if (!auth.signInWithOtp) {
      throw new Error("Supabase OTP sign-in is not available");
    }

    return auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: getAuthRedirectUrl("auth/callback"),
        data: {
          guestId,
          locale,
          returnUrl,
        },
      },
    });
  },

  async signInWithOAuth(provider: Provider) {
    const auth = supabase.auth as typeof supabase.auth & {
      signInWithOAuth?: (params: { provider: Provider; options?: Record<string, unknown> }) => Promise<unknown>;
    };

    if (!auth.signInWithOAuth) {
      throw new Error("Supabase OAuth sign-in is not available");
    }

    return auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: getAuthRedirectUrl("auth/callback"),
        queryParams: {
          guestId: await this.getGuestId(),
        },
      },
    });
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    await removePreference(GUEST_ID_KEY);
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) return null;
    return data.session;
  },

  async getUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user;
  },

  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },

  async getGuestId(): Promise<string> {
    const existingGuestId = await getPreference(GUEST_ID_KEY);
    if (existingGuestId) return existingGuestId;

    const guestId = createUuid();
    await setPreference(GUEST_ID_KEY, guestId);
    return guestId;
  },

  async handlePostLoginMigration(userId: string, locale?: string, manualGuestId?: string) {
    const guestId = manualGuestId || (await getPreference(GUEST_ID_KEY));

    if (guestId) {
      await creditService.migrateGuestData(guestId, userId, locale);
      await removePreference(GUEST_ID_KEY);
    }

    await creditService.getCredits({ userId, locale });
  },
};
