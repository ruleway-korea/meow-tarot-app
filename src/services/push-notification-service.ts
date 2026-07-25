import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { useAuthStore } from "../stores/auth-store";

// Configure notification behavior when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class PushNotificationService {
  /**
   * Request push permissions and register the device token on Supabase
   */
  public async registerForPushNotifications(): Promise<string | null> {
    if (Platform.OS === "web") {
      return null;
    }

    try {
      // 1. Check existing permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // 2. Request permission if not granted
      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        console.log("[Push Service] Push notification permission was denied.");
        return null;
      }

      // 3. Get native device push token (FCM for Android, APNs for iOS)
      // Note: We fetch the native device token since the Supabase backend sends push notifications directly via FCM Legacy API.
      let token: string;
      try {
        const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
        if (!projectId) {
          console.warn("[Push Service] EAS Project ID missing. Using default token fetch.");
        }
        
        const tokenResponse = await Notifications.getDevicePushTokenAsync();
        token = tokenResponse.data;
      } catch (tokenErr) {
        // Fallback to Expo Push Token if native device token fetch fails in some Expo Go environments
        console.warn("[Push Service] Failed to get native device token, trying Expo push token:", tokenErr);
        const expoTokenResponse = await Notifications.getExpoPushTokenAsync({
          projectId: Constants.expoConfig?.extra?.eas?.projectId,
        });
        token = expoTokenResponse.data;
      }

      console.log(`[Push Service] Device Push Token acquired: ${token}`);

      // 4. Set up Android notification channel
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("default", {
          name: "default",
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#D4AF37", // Gold theme color
        });
      }

      // 5. Sync token to Supabase if the user is authenticated
      await this.syncTokenToSupabase(token);

      return token;
    } catch (err) {
      console.error("[Push Service] Failed to register push notifications:", err);
      return null;
    }
  }

  /**
   * Sends the push token to Supabase Edge Function (push-token)
   */
  public async syncTokenToSupabase(token: string): Promise<boolean> {
    const { user, session } = useAuthStore.getState();

    // The Supabase Edge function 'push-token' requires authentication (401 Unauthorized for guests)
    if (!user || !session?.access_token) {
      console.log("[Push Service] User is not authenticated. Postponing push token sync.");
      return false;
    }

    try {
      const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error("[Push Service] Supabase configuration missing in environment.");
        return false;
      }

      const response = await fetch(`${SUPABASE_URL}/functions/v1/push-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          token: token,
          platform: Platform.OS,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("[Push Service] Failed to sync push token with Supabase:", response.status, errorText);
        return false;
      }

      console.log("[Push Service] Push token successfully synced with Supabase.");
      return true;
    } catch (err) {
      console.error("[Push Service] Error syncing push token with Supabase:", err);
      return false;
    }
  }
}

export const pushNotificationService = new PushNotificationService();
