import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { KeyValueStorage } from "./storage/secure-store";
import { getKeyValueStorage } from "./storage/secure-store";

type SessionLike = {
  access_token: string;
  refresh_token: string;
};

type AuthSession = {
  access_token: string;
  refresh_token: string;
  user: Record<string, unknown> | null;
};

type AuthResult<T> = {
  data: T;
  error: Error | null;
};

type AuthStateChangeSubscription = {
  data: {
    subscription: {
      unsubscribe: () => void;
    };
  };
};

type SupabaseAuthClient = {
  getSession: () => Promise<AuthResult<{ session: AuthSession | null }>>;
  getUser: () => Promise<AuthResult<{ user: AuthSession["user"] }>>;
  signOut: () => Promise<{ error: Error | null }>;
  signInWithPassword: (credentials: { email: string; password: string }) => Promise<AuthResult<{ user: AuthSession["user"]; session: AuthSession | null }>>;
  signUpWithPassword: (credentials: { email: string; password: string }) => Promise<AuthResult<{ user: AuthSession["user"]; session: AuthSession | null }>>;
  onAuthStateChange: (callback: (event: string, session: AuthSession | null) => void) => AuthStateChangeSubscription;
};

export type SupabaseClientLike = {
  auth: SupabaseAuthClient;
  from: SupabaseClient["from"];
  rpc: SupabaseClient["rpc"];
  storage: SupabaseClient["storage"];
};

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? "";
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

function missingConfigError() {
  return new Error("Supabase is not configured");
}

async function createSupabaseStorage(): Promise<KeyValueStorage> {
  return getKeyValueStorage();
}

function createMissingConfigAuthClient(): SupabaseAuthClient {
  const error = missingConfigError();

  return {
    async getSession() {
      return { data: { session: null }, error };
    },
    async getUser() {
      return { data: { user: null }, error };
    },
    async signOut() {
      return { error };
    },
    async signInWithPassword() {
      return { data: { user: null, session: null }, error };
    },
    async signUpWithPassword() {
      return { data: { user: null, session: null }, error };
    },
    onAuthStateChange() {
      return {
        data: {
          subscription: {
            unsubscribe: () => undefined,
          },
        },
      };
    },
  };
}

function createMissingConfigQueryBuilder() {
  const error = missingConfigError();
  const builder = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    delete: () => builder,
    upsert: () => builder,
    eq: () => builder,
    is: () => builder,
    order: () => builder,
    range: () => builder,
    limit: () => builder,
    single: async () => ({ data: null, error }),
    maybeSingle: async () => ({ data: null, error }),
    then: (resolve: (value: { data: null; error: Error }) => void) => resolve({ data: null, error }),
  };

  return builder;
}

function createMissingConfigClient(): SupabaseClientLike {
  const error = missingConfigError();

  return {
    auth: createMissingConfigAuthClient(),
    from: (() => createMissingConfigQueryBuilder()) as unknown as SupabaseClient["from"],
    rpc: (async () => ({ data: null, error })) as unknown as SupabaseClient["rpc"],
    storage: {
      from: () => ({
        upload: async () => ({ data: null, error }),
        download: async () => ({ data: null, error }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      }),
    } as unknown as SupabaseClient["storage"],
  };
}

function createConfiguredClient(): SupabaseClientLike {
  const storagePromise = createSupabaseStorage();

  const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      storage: {
        getItem: async (key: string) => {
          const storage = await storagePromise;
          return storage.getItem(key);
        },
        setItem: async (key: string, value: string) => {
          const storage = await storagePromise;
          await storage.setItem(key, value);
        },
        removeItem: async (key: string) => {
          const storage = await storagePromise;
          await storage.removeItem(key);
        },
      },
      persistSession: true,
      detectSessionInUrl: false,
      autoRefreshToken: true,
    },
  }) as unknown as SupabaseClientLike;

  const authWithCompatibility = client.auth as SupabaseAuthClient & {
    signUp?: SupabaseAuthClient["signUpWithPassword"];
    signUpWithPassword?: SupabaseAuthClient["signUpWithPassword"];
  };

  if (!authWithCompatibility.signUpWithPassword && authWithCompatibility.signUp) {
    authWithCompatibility.signUpWithPassword = authWithCompatibility.signUp;
  }

  return client;
}

export const supabase: SupabaseClientLike = SUPABASE_URL && SUPABASE_ANON_KEY ? createConfiguredClient() : createMissingConfigClient();

export function isSupabaseConfigured(): boolean {
  return SUPABASE_URL.length > 0 && SUPABASE_ANON_KEY.length > 0;
}
