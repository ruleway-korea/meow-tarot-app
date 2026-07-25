import { useCallback, useEffect, useState } from "react";
import { AppState } from "react-native";

import { authService } from "../services/auth-service";
import { creditService } from "../services/credit-service";
import { useAuthStore } from "../stores/auth-store";

export interface Credits {
  free: number;
  paid: number;
}

export function useCredits() {
  const user = useAuthStore((s) => s.user);
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const [credits, setCredits] = useState<Credits>({ free: 0, paid: 0 });
  const [guestId, setGuestId] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const refreshCredits = useCallback(async () => {
    if (isHydrating) return;

    try {
      const currentGuestId = await authService.getGuestId();
      setGuestId(currentGuestId);

      const userId = user && typeof user.id === "string" ? user.id : undefined;
      const identifier = userId ? { userId } : { guestId: currentGuestId };

      const creditData = await creditService.getCredits(identifier);
      setCredits({
        free: creditData.free_credits,
        paid: creditData.paid_credits,
      });
    } catch (error) {
      const errMsg =
        error instanceof Error
          ? error.message
          : String((error as { message?: string })?.message ?? "");
      const isNetworkError =
        errMsg.toLowerCase().includes("failed to fetch") ||
        errMsg.toLowerCase().includes("networkerror");
      if (!isNetworkError && __DEV__) {
        console.warn("Failed to load credits:", errMsg);
      }
    } finally {
      setIsLoading(false);
    }
  }, [user, isHydrating]);

  useEffect(() => {
    if (!isHydrating) {
      setCredits({ free: 0, paid: 0 });
      refreshCredits();
    }
  }, [user, isHydrating, refreshCredits]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        refreshCredits();
      }
    });
    return () => sub.remove();
  }, [refreshCredits]);

  return {
    credits,
    user,
    guestId,
    isLoading,
    refreshCredits,
  };
}
