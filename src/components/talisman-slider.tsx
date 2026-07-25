import { useRef } from "react";
import { Animated, Image, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { radius, spacing } from "../theme";

const SAMPLES = [
  { src: require("../../assets/images/meow_talisman_en.png"), title: "Enlightenment (EN)" },
  { src: require("../../assets/images/meow_talisman_kr.png"), title: "축복 (KR)" },
  { src: require("../../assets/images/meow_talisman_vi.png"), title: "Sự May Mắn (VI)" },
];

// Triplicate for infinite-loop visual
const DISPLAY = [...SAMPLES, ...SAMPLES, ...SAMPLES];

const CARD_W = 100;
const CARD_H = Math.round(CARD_W * 1.75); // 2:3.5 ratio = 175px

export function TalismanSlider() {
  const router = useRouter();

  return (
    <View style={styles.root}>
      {/* Left fade overlay */}
      <View style={[styles.fadeOverlay, styles.fadeLeft]} pointerEvents="none" />
      {/* Right fade overlay */}
      <View style={[styles.fadeOverlay, styles.fadeRight]} pointerEvents="none" />

      <View style={styles.row}>
        {DISPLAY.map((sample, index) => (
          <Pressable
            key={index}
            style={styles.card}
            onPress={() => router.push("/talisman")}
          >
            <View style={styles.cardBorder}>
              <Image
                source={sample.src}
                style={styles.cardImage}
                resizeMode="cover"
              />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    overflow: "hidden",
    paddingVertical: spacing.lg,
    position: "relative",
  },
  fadeOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 40,
    zIndex: 10,
  },
  fadeLeft: {
    left: 0,
    // Gradient from black to transparent - approximated with opacity
    backgroundColor: "rgba(5,4,10,0.5)",
  },
  fadeRight: {
    right: 0,
    backgroundColor: "rgba(5,4,10,0.5)",
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    flexShrink: 0,
  },
  cardBorder: {
    width: "100%",
    height: "100%",
    borderRadius: radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.3)",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
});

export default TalismanSlider;
