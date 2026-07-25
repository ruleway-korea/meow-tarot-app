import { usePathname } from "expo-router";
import { Stack } from "expo-router/stack";
import { useEffect } from "react";
import { Platform, StyleSheet, View } from "react-native";

import { AuthInitializer } from "../src/components/auth-initializer";
import { CustomTabBar } from "../src/components/custom-tab-bar";
import { GlobalHeader } from "../src/components/global-header";
import { MysticalBackground } from "../src/components/mystical-background";
import { ToastProvider } from "../src/components/toast";
import { I18nProvider } from "../src/lib/i18n";
import { pushNotificationService } from "../src/services/push-notification-service";
import { useAuthStore } from "../src/stores/auth-store";

// Screens where the bottom nav should NOT appear
const HIDDEN_NAV_PREFIXES = ["/auth/", "/legal/"];

/** Web 전용: 우주 배경 + 성운 + 별 CSS를 DOM에 직접 주입 */
function useMysticalWebBackground() {
  useEffect(() => {
    if (Platform.OS !== "web") return;

    // 1) 글로벌 스타일 주입
    const style = document.createElement("style");
    style.id = "mystical-bg-style";
    style.textContent = `
      html, body { margin:0; padding:0; }
      /* body에 직접 배경 설정 - body의 배경이 canvas background가 되어 바닥 레이어 */
      body {
        background-color: #050508 !important;
        background-image: url('/bg-space.png') !important;
        background-size: cover !important;
        background-position: center !important;
        background-repeat: no-repeat !important;
        background-attachment: fixed !important;
      }
      /* RN Web root 투명화 */
      html { background: transparent !important; }
      #root { background: transparent !important; }
      /* React Navigation이 인라인 스타일로 주입하는 회색 배경 강제 투명화 */
      #root div[style*="background-color: rgb(242, 242, 242)"] {
        background-color: transparent !important;
      }
      #root div[style*="background-color:rgb(242,242,242)"] {
        background-color: transparent !important;
      }
      /* 배경 이미지 애니메이션 */
      @keyframes cosmicDrift {
        0%, 100% { transform: scale(1) translate(0,0); }
        50%       { transform: scale(1.15) translate(-1%,1%); }
      }
      @keyframes twinkle {
        0%, 100% { opacity: 0.85; }
        50%       { opacity: 0.3; }
      }
      @keyframes shoot {
        0%   { opacity:0; transform: translateX(0) translateY(0); }
        5%   { opacity:1; }
        80%  { opacity:1; }
        100% { opacity:0; transform: translateX(-400px) translateY(400px); }
      }
      /* star field overlay */
      .mystical-stars {
        position: fixed; inset: 0; pointer-events: none; z-index: 0;
        background-image:
          radial-gradient(2px 2px at 20px 30px,#fff,rgba(0,0,0,0)),
          radial-gradient(2px 2px at 40px 70px,#fff,rgba(0,0,0,0)),
          radial-gradient(1.5px 1.5px at 80px 50px,#fff,rgba(0,0,0,0)),
          radial-gradient(2px 2px at 130px 10px,#fff,rgba(0,0,0,0)),
          radial-gradient(1px 1px at 160px 90px,#fff,rgba(0,0,0,0)),
          radial-gradient(2px 2px at 50px 160px,#fff,rgba(0,0,0,0));
        background-repeat: repeat;
        background-size: 200px 200px;
        opacity: 0.8;
        animation: twinkle 4s ease-in-out infinite;
      }
      /* shooting star */
      .mystical-shoot {
        position: fixed; pointer-events: none; z-index: 9999;
        width: 8px; height: 8px; border-radius:50%;
        background:#fff;
        box-shadow: 0 0 6px 2px rgba(255,255,255,0.4);
        opacity:0;
        animation: shoot 7s linear infinite;
      }
      .mystical-shoot::before {
        content:''; position:absolute; top:50%; left:8px;
        transform:translateY(-50%);
        width:220px; height:2px;
        background:linear-gradient(90deg,rgba(255,255,255,0.8),transparent);
      }
    `;
    document.head.appendChild(style);

    // 2) 배경 오버레이 div들을 body에 삽입
    const bgDiv = document.createElement("div");
    bgDiv.id = "mystical-bg-img";
    bgDiv.style.cssText = "position:fixed;inset:0;z-index:0;pointer-events:none;animation:cosmicDrift 80s linear infinite";

    // 비네트 (가장자리 어둡게)
    const vignette = document.createElement("div");
    vignette.style.cssText = "position:absolute;inset:0;background:radial-gradient(circle at center,transparent 30%,rgba(0,0,0,0.6) 120%);pointer-events:none";
    bgDiv.appendChild(vignette);

    // 별 레이어
    const stars = document.createElement("div");
    stars.className = "mystical-stars";
    stars.id = "mystical-stars";

    // 유성 1
    const shoot1 = document.createElement("div");
    shoot1.className = "mystical-shoot";
    shoot1.id = "mystical-shoot1";
    shoot1.style.cssText += "top:20%;left:80%;animation-delay:2s;";

    // 유성 2
    const shoot2 = document.createElement("div");
    shoot2.className = "mystical-shoot";
    shoot2.id = "mystical-shoot2";
    shoot2.style.cssText += "top:60%;left:10%;animation-delay:12s;";

    document.body.insertBefore(bgDiv, document.body.firstChild);
    document.body.insertBefore(stars, document.body.firstChild);
    document.body.appendChild(shoot1);
    document.body.appendChild(shoot2);

    return () => {
      document.getElementById("mystical-bg-style")?.remove();
      document.getElementById("mystical-bg-img")?.remove();
      document.getElementById("mystical-stars")?.remove();
      document.getElementById("mystical-shoot1")?.remove();
      document.getElementById("mystical-shoot2")?.remove();
    };
  }, []);
}

function RootLayoutInner() {
  const pathname = usePathname();
  const hideNav = HIDDEN_NAV_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isSignedIn = useAuthStore((state) => state.isSignedIn);

  useMysticalWebBackground();

  useEffect(() => {
    pushNotificationService.registerForPushNotifications().catch(() => {});
  }, [isSignedIn]);

  const screenStack = (
    <>
      <MysticalBackground />
      <Stack screenOptions={{ contentStyle: { backgroundColor: "transparent" } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/login" options={{ headerShown: false }} />
        <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
        <Stack.Screen name="auth/callback" options={{ headerShown: false }} />
        <Stack.Screen name="reading/theme" options={{ headerShown: false }} />
        <Stack.Screen name="reading/select" options={{ headerShown: false }} />
        <Stack.Screen name="reading/chat" options={{ headerShown: false }} />
        <Stack.Screen name="reading/result" options={{ headerShown: false }} />
        <Stack.Screen name="reading/yearly" options={{ headerShown: false }} />
        <Stack.Screen name="reading/yearly-select" options={{ headerShown: false }} />
        <Stack.Screen name="reading/yearly-shuffle" options={{ headerShown: false }} />
        <Stack.Screen name="pricing/index" options={{ headerShown: false }} />
        <Stack.Screen name="history/[sessionId]" options={{ title: "History" }} />
        <Stack.Screen name="talisman/index" options={{ headerShown: false }} />
        <Stack.Screen name="lucky/index" options={{ headerShown: false }} />
        <Stack.Screen name="encyclopedia/index" options={{ headerShown: false }} />
        <Stack.Screen name="legal/terms" options={{ title: "Terms of Service" }} />
        <Stack.Screen name="legal/privacy" options={{ title: "Privacy Policy" }} />
      </Stack>
      <GlobalHeader />
      {!hideNav && <CustomTabBar />}
    </>
  );

  return <View style={styles.root}>{screenStack}</View>;
}

export default function RootLayout() {
  return (
    <I18nProvider>
      <AuthInitializer />
      <ToastProvider>
        <RootLayoutInner />
      </ToastProvider>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#050508",
  },
});
