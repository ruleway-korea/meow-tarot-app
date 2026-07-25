import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth-store";

export function AuthInitializer() {
  const restoreSession = useAuthStore((s) => s.restoreSession);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return null;
}
