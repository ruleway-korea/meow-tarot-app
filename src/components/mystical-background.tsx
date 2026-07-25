/**
 * MysticalBackground
 * Web: CSS body background (bg-space.png) + nebula/stars/shooting stars overlay
 * Native: Full background (ImageBackground zoom + nebula + stars + shooting stars)
 */
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  ImageBackground,
  Platform,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import AnimatedRN, {
  Easing as REasing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const bgImage = require("../../assets/images/bg-space.png");

// ─── Static star positions ────────────────────────────────────────────────────
const STARS = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 37 + 11) % 97) + 1.5,
  y: ((i * 61 + 7) % 93) + 3,
  size: i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.8 : 1.2,
}));

// ─── Star field ───────────────────────────────────────────────────────────────
function StarLayer({ opacity }: { opacity: AnimatedRN.SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <AnimatedRN.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      {STARS.map((s, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: `${s.x}%` as any,
            top: `${s.y}%` as any,
            width: s.size,
            height: s.size,
            borderRadius: s.size,
            backgroundColor: "#ffffff",
          }}
        />
      ))}
    </AnimatedRN.View>
  );
}

// ─── Nebula blob ─────────────────────────────────────────────────────────────
function NebulaBlob({
  color, size, posStyle, duration, txRange, tyRange, opacity = 0.35,
}: {
  color: string; size: number; posStyle: object; duration: number;
  txRange: number; tyRange: number; opacity?: number;
}) {
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sc  = useSharedValue(1);

  useEffect(() => {
    tx.value = withRepeat(withTiming(txRange, { duration, easing: REasing.inOut(REasing.ease) }), -1, true);
    ty.value = withRepeat(withTiming(tyRange, { duration: duration * 0.85, easing: REasing.inOut(REasing.ease) }), -1, true);
    sc.value  = withRepeat(withTiming(1.15,   { duration: duration * 0.6,  easing: REasing.inOut(REasing.ease) }), -1, true);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: sc.value }],
  }));

  return (
    <AnimatedRN.View
      pointerEvents="none"
      style={[{ position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity }, posStyle, style]}
    />
  );
}

// ─── Shooting star (React Native Animated API — reliable timer-based loop) ───
const SHOOT_DX = -268; // left
const SHOOT_DY =  268; // down
const SHOOT_MS = 700;  // flight time
const PAUSE_MS = 6300; // gap between shots

function ShootingStar({
  startXPct,
  startYPct,
  initialDelay,
}: {
  startXPct: number;
  startYPct: number;
  initialDelay: number;
}) {
  const { width, height } = useWindowDimensions();
  const startX = (width  * startXPct) / 100;
  const startY = (height * startYPct) / 100;

  const opacity   = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout>;

    const runShot = () => {
      // Reset
      opacity.setValue(0);
      translateX.setValue(0);
      translateY.setValue(0);

      // Fly: opacity 0→1→1→0 and position 0→end simultaneously
      Animated.parallel([
        Animated.sequence([
          Animated.timing(opacity, { toValue: 1,   duration: 100, useNativeDriver: false }),
          Animated.timing(opacity, { toValue: 1,   duration: 400, useNativeDriver: false }),
          Animated.timing(opacity, { toValue: 0,   duration: 200, useNativeDriver: false }),
        ]),
        Animated.timing(translateX, { toValue: SHOOT_DX, duration: SHOOT_MS, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(translateY, { toValue: SHOOT_DY, duration: SHOOT_MS, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      ]).start(({ finished }) => {
        if (finished) {
          timerId = setTimeout(runShot, PAUSE_MS);
        }
      });
    };

    timerId = setTimeout(runShot, initialDelay);
    return () => {
      clearTimeout(timerId);
      opacity.stopAnimation();
      translateX.stopAnimation();
      translateY.stopAnimation();
    };
  }, [width, height]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: startX,
        top: startY,
        zIndex: 999,
        opacity,
        transform: [{ translateX }, { translateY }],
      }}
    >
      {/* Star head */}
      <View style={styles.starDot} />
      {/* Tail — extends RIGHT (opposite of leftward travel direction) */}
      <View style={styles.starTail} />
    </Animated.View>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────
export function MysticalBackground() {
  const isNative = Platform.OS !== "web";
  const bgScale  = useSharedValue(1);
  const starFade = useSharedValue(0.8);

  useEffect(() => {
    if (isNative) {
      bgScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 40_000, easing: REasing.inOut(REasing.ease) }),
          withTiming(1,    { duration: 40_000, easing: REasing.inOut(REasing.ease) }),
        ),
        -1,
      );
    }
    starFade.value = withRepeat(
      withSequence(
        withTiming(0.3,  { duration: 2000, easing: REasing.inOut(REasing.ease) }),
        withTiming(0.9,  { duration: 2000, easing: REasing.inOut(REasing.ease) }),
      ),
      -1,
    );
  }, []);

  const bgAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bgScale.value }],
  }));

  return (
    <View
      pointerEvents="none"
      style={[styles.container, isNative ? styles.darkBg : styles.transparentBg]}
    >
      {/* Native only: animated background image */}
      {isNative && (
        <AnimatedRN.View style={[StyleSheet.absoluteFill, bgAnimStyle]}>
          <ImageBackground source={bgImage} style={StyleSheet.absoluteFill} resizeMode="cover" />
        </AnimatedRN.View>
      )}

      {/* Nebulas */}
      <NebulaBlob color="#4c1d95" size={320} posStyle={{ top: -60,  left: -60  }} duration={40_000} txRange={40}  tyRange={35}  opacity={0.45} />
      <NebulaBlob color="#0c4a6e" size={380} posStyle={{ bottom: -80, right: -60 }} duration={50_000} txRange={-40} tyRange={-25} opacity={0.40} />
      <NebulaBlob color="#701a75" size={280} posStyle={{ top: "40%" as any, left: "25%" as any }} duration={30_000} txRange={20} tyRange={20} opacity={0.25} />

      {/* Stars */}
      <StarLayer opacity={starFade} />

      {/* Shooting stars */}
      <ShootingStar startXPct={78} startYPct={12} initialDelay={800}  />
      <ShootingStar startXPct={85} startYPct={30} initialDelay={5500} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  darkBg: {
    backgroundColor: "#050508",
  },
  transparentBg: {
    backgroundColor: "transparent",
  },
  starDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#ffffff",
    shadowColor: "#ffffff",
    shadowOpacity: 1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  starTail: {
    position: "absolute",
    left: 6,
    top: 1,
    width: 180,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
});
