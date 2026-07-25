import { usePathname, useRouter } from "expo-router";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getCurrentLocale } from "../lib/i18n/runtime";

const ACTIVE = "#d4a64a";
const INACTIVE = "rgba(173,165,191,0.55)";
const NAV_BG = "rgba(5,5,16,0.96)";
const BORDER = "rgba(255,255,255,0.1)";
const READING_BG = "#1a1a2e";
const READING_ACTIVE_BG = "#d4a64a";

const labels = {
  ko: { home: "홈", grimoire: "도감", reading: "리딩", talisman: "부적", my: "마이" },
  en: { home: "Home", grimoire: "Grimoire", reading: "Reading", talisman: "Talisman", my: "My" },
  vi: { home: "Home", grimoire: "Sach", reading: "Xem boi", talisman: "Bua", my: "Toi" },
} as const;

type TabKey = "home" | "encyclopedia" | "reading" | "talisman" | "my";

function SideTabItem({
  emoji,
  label,
  active,
  onPress,
}: {
  emoji: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.sideTab} onPress={onPress}>
      <Text style={[styles.sideEmoji, { opacity: active ? 1 : 0.5 }]}>{emoji}</Text>
      <Text style={[styles.sideLabel, { color: active ? ACTIVE : INACTIVE }]}>{label}</Text>
      {active && <View style={styles.dot} />}
    </Pressable>
  );
}

export function CustomTabBar() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const locale = getCurrentLocale();
  const t = labels[locale] ?? labels.en;

  const activeTab: TabKey = (() => {
    if (pathname.startsWith("/reading")) return "reading";
    if (pathname === "/talisman" || pathname.startsWith("/talisman/")) return "talisman";
    if (pathname === "/encyclopedia" || pathname.startsWith("/encyclopedia/")) return "encyclopedia";
    if (pathname === "/my" || pathname.startsWith("/my/") || pathname.startsWith("/auth")) return "my";
    return "home";
  })();

  const pb = Math.max(insets.bottom, Platform.OS === "web" ? 8 : 4);

  return (
    <View style={[styles.outer, { paddingBottom: pb }]} pointerEvents="box-none">
      {/* The elevated reading circle sits above the pill */}
      <View style={styles.readingAnchor} pointerEvents="box-none">
        <Pressable
          style={styles.readingPressable}
          onPress={() => router.push("/reading/theme")}
        >
          <View
            style={[
              styles.readingCircle,
              activeTab === "reading" && styles.readingCircleActive,
            ]}
          >
            <Text style={styles.readingEmoji}>🔮</Text>
          </View>
        </Pressable>
      </View>

      {/* The pill bar */}
      <View style={styles.pill}>
        <SideTabItem
          emoji="🏠"
          label={t.home}
          active={activeTab === "home"}
          onPress={() => router.push("/")}
        />
        <SideTabItem
          emoji="📖"
          label={t.grimoire}
          active={activeTab === "encyclopedia"}
          onPress={() => router.push("/encyclopedia")}
        />

        {/* Centre slot for the reading button label */}
        <Pressable
          style={styles.centerSlot}
          onPress={() => router.push("/reading/theme")}
        >
          <Text
            style={[
              styles.centerLabel,
              { color: activeTab === "reading" ? ACTIVE : INACTIVE },
            ]}
          >
            {t.reading}
          </Text>
          {activeTab === "reading" && <View style={styles.dot} />}
        </Pressable>

        <SideTabItem
          emoji="🌙"
          label={t.talisman}
          active={activeTab === "talisman"}
          onPress={() => router.push("/talisman")}
        />
        <SideTabItem
          emoji="👤"
          label={t.my}
          active={activeTab === "my"}
          onPress={() => router.push("/my")}
        />
      </View>
    </View>
  );
}

const PILL_H = 60; // pill height in px  (web: ~60px from py-3 + content)
const CIRCLE_SIZE = 60; // reading circle diameter  (web: w-16 h-16 = 64px)
const OVERLAP = 50; // circle overlaps pill by 50px → sticks out ~10px above pill

const styles = StyleSheet.create({
  outer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 16,
  },

  // Reading circle anchored above pill
  readingAnchor: {
    position: "absolute",
    // position it so the bottom of the circle is inside the pill by OVERLAP px
    bottom: PILL_H - OVERLAP + 8,
    alignSelf: "center",
    zIndex: 10,
  },
  readingPressable: {
    alignItems: "center",
  },
  readingCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: READING_BG,
    borderWidth: 1.5,
    borderColor: "rgba(212,166,74,0.45)",
    alignItems: "center",
    justifyContent: "center",
    // shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  readingCircleActive: {
    backgroundColor: READING_ACTIVE_BG,
    borderColor: READING_ACTIVE_BG,
    shadowColor: READING_ACTIVE_BG,
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  readingEmoji: {
    fontSize: 30,
    lineHeight: 36,
    textAlign: "center",
  },

  // Pill
  pill: {
    width: "100%",
    maxWidth: 480,
    height: PILL_H,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: NAV_BG,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: BORDER,
    paddingHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.7,
    shadowRadius: 20,
    elevation: 20,
  },

  // Side tab items
  sideTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  sideEmoji: {
    fontSize: 20,
    lineHeight: 24,
    textAlign: "center",
  },
  sideLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    textAlign: "center",
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: ACTIVE,
    marginTop: 1,
  },

  // Centre slot (just the label under the floating circle)
  centerSlot: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 6,
    gap: 2,
  },
  centerLabel: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.3,
    textTransform: "uppercase",
    textAlign: "center",
  },
});

export default CustomTabBar;
