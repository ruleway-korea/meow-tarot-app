import { useEffect, useState, useSyncExternalStore } from "react";
import { createContext, useContext, type ReactNode } from "react";

import {
  getLocalePreference,
  hydrateLocalePreference,
  subscribeLocalePreference,
} from "../../stores/app-settings-store";

import { setLocale, t } from "./runtime";
import { defaultLocale, supportedLocales, type SupportedLocale } from "./locales";

type I18nContextValue = {
  locale: SupportedLocale;
  defaultLocale: SupportedLocale;
  supportedLocales: readonly SupportedLocale[];
  setLocale: typeof setLocale;
  t: typeof t;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export async function hydrateLocalePreferenceSafely(): Promise<SupportedLocale> {
  try {
    return await hydrateLocalePreference();
  } catch {
    return getLocalePreference();
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocalePreference, getLocalePreference, getLocalePreference);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    void (async () => {
      await hydrateLocalePreferenceSafely();
      if (active) {
        setReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <I18nContext.Provider
      value={{
        locale,
        defaultLocale,
        supportedLocales,
        setLocale,
        t,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);

  if (!context) {
    throw new Error("useI18n must be used within I18nProvider");
  }

  return context;
}
