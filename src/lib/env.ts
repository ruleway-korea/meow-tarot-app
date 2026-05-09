export type AppEnv = {
  apiBaseUrl: string;
  appApiKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
};

export function trimEnvValue(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function getAppEnv(): AppEnv {
  return {
    apiBaseUrl: trimEnvValue(process.env.EXPO_PUBLIC_API_BASE_URL),
    appApiKey: trimEnvValue(process.env.EXPO_PUBLIC_APP_API_KEY),
    supabaseUrl: trimEnvValue(process.env.EXPO_PUBLIC_SUPABASE_URL),
    supabaseAnonKey: trimEnvValue(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  };
}

export function isApiConfigured(env: Pick<AppEnv, "apiBaseUrl" | "appApiKey"> = getAppEnv()): boolean {
  return env.apiBaseUrl.length > 0 && env.appApiKey.length > 0;
}

export function isSupabaseConfigured(
  env: Pick<AppEnv, "supabaseUrl" | "supabaseAnonKey"> = getAppEnv(),
): boolean {
  return env.supabaseUrl.length > 0 && env.supabaseAnonKey.length > 0;
}
