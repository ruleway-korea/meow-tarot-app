import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { colors, radius, spacing } from "../theme";

// ─── Types ───────────────────────────────────────────────────────────────────

type ToastType = "success" | "error" | "info";

interface ToastData {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}

// ─── Single Toast Item ────────────────────────────────────────────────────────

function ToastItem({
  toast,
  onHide,
}: {
  toast: ToastData;
  onHide: () => void;
}) {
  const translateY = useSharedValue(80);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    // Slide in
    translateY.value = withTiming(0, { duration: 300 });
    opacity.value = withTiming(1, { duration: 300 });

    // Auto-hide after 3 seconds
    const timer = setTimeout(() => {
      translateY.value = withTiming(80, { duration: 250 });
      opacity.value = withTiming(0, { duration: 250 });
      setTimeout(onHide, 260);
    }, 3000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const bgStyle = toastBgStyle(toast.type);

  return (
    <Animated.View style={[styles.toast, bgStyle, animStyle]}>
      <Text style={styles.toastText}>{toast.message}</Text>
    </Animated.View>
  );
}

function toastBgStyle(type: ToastType) {
  switch (type) {
    case "success":
      return styles.toastSuccess;
    case "error":
      return styles.toastError;
    case "info":
    default:
      return styles.toastInfo;
  }
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const counterRef = useRef(0);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      const id = ++counterRef.current;
      setToasts((prev) => [...prev, { id, message, type }]);
    },
    [],
  );

  const hideToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <View style={styles.container} pointerEvents="none">
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onHide={() => hideToast(toast.id)}
          />
        ))}
      </View>
    </ToastContext.Provider>
  );
}

export default ToastProvider;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 100,
    left: spacing.lg,
    right: spacing.lg,
    alignItems: "center",
    gap: spacing.sm,
    zIndex: 9999,
  },
  toast: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    maxWidth: 400,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  toastSuccess: {
    backgroundColor: "#1e5c3a",
    borderWidth: 1,
    borderColor: `${colors.success}55`,
  },
  toastError: {
    backgroundColor: "#5c1e1e",
    borderWidth: 1,
    borderColor: `${colors.danger}55`,
  },
  toastInfo: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: `${colors.accent}88`,
  },
  toastText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 20,
  },
});
