import {
  getLocalePreference,
  setLocalePreference,
} from "../../stores/app-settings-store";

import { getMessageValue, messageCatalogs } from "./messages";
import { defaultLocale, supportedLocales, type SupportedLocale } from "./locales";

export { defaultLocale, supportedLocales, type SupportedLocale };

export function getCurrentLocale(): SupportedLocale {
  return getLocalePreference();
}

export async function setLocale(locale: string): Promise<SupportedLocale> {
  return setLocalePreference(locale);
}

export function t(key: string, fallback?: string): string {
  const message = getMessageValue(messageCatalogs[getCurrentLocale()], key);

  if (typeof message === "string") {
    return message;
  }

  return fallback ?? key;
}
