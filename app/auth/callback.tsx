import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";

import { LocalizedText } from "@/components/primitives/localized-text";
import { authService } from "@/services/auth-service";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { colors, spacing } from "@/theme";

function parseParamsFromUrl(url: string) {
  const parsed = Linking.parse(url);
  const hash = url.includes("#") ? url.split("#")[1] : "";
  const hashParams = new URLSearchParams(hash);
  const queryParams = parsed.queryParams ?? {};

  return {
    access_token: (queryParams.access_token as string) || hashParams.get("access_token") || "",
    refresh_token: (queryParams.refresh_token as string) || hashParams.get("refresh_token") || "",
    code: (queryParams.code as string) || hashParams.get("code") || "",
  };
}

export default function AuthCallbackScreen() {
  const router = useRouter();
  const applySession = useAuthStore((s) => s.applySession);
  const params = useLocalSearchParams<{ returnUrl?: string; locale?: string; guestId?: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function completeAuth(initialUrl?: string | null) {
      try {
        const url = initialUrl ?? (await Linking.getInitialURL());
        const tokens = url ? parseParamsFromUrl(url) : { access_token: "", refresh_token: "", code: "" };

        if (tokens.access_token && tokens.refresh_token) {
          const { data, error: sessionError } = await (supabase.auth as any).setSession({
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
          });
          if (sessionError) throw sessionError;
          if (data.session) applySession(data.session as any);
        } else if (tokens.code) {
          const { data, error: exchangeError } = await (supabase.auth as any).exchangeCodeForSession(tokens.code);
          if (exchangeError) throw exchangeError;
          if (data.session) applySession(data.session as any);
        } else {
          const session = await authService.getSession();
          if (session) applySession(session as any);
        }

        const user = await authService.getUser();
        if (user && typeof user.id === "string") {
          await authService.handlePostLoginMigration(
            user.id,
            typeof params.locale === "string" ? params.locale : undefined,
            typeof params.guestId === "string" ? params.guestId : undefined,
          );
        }

        if (!mounted) return;
        const dest = typeof params.returnUrl === "string" && params.returnUrl.startsWith("/")
          ? params.returnUrl
          : "/my";
        router.replace(dest as any);
      } catch (e) {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : "Auth failed");
      }
    }

    completeAuth();
    const sub = Linking.addEventListener("url", ({ url }) => completeAuth(url));
    return () => {
      mounted = false;
      sub.remove();
    };
  }, [applySession, params.guestId, params.locale, params.returnUrl, router]);

  return (
    <View style={styles.container}>
      {error ? (
        <LocalizedText style={styles.error}>{error}</LocalizedText>
      ) : (
        <>
          <ActivityIndicator color={colors.accent} size="large" />
          <LocalizedText muted style={styles.text}>로그인 처리 중...</LocalizedText>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  text: { fontSize: 14 },
  error: { color: colors.danger, paddingHorizontal: spacing.xl, textAlign: "center" },
});
