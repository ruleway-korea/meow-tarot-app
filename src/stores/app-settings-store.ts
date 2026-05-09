import * as Localization from "expo-localization";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { defaultLocale, supportedLocales, type SupportedLocale } from "../lib/i18n/locales";

const localePreferenceStorageKey = "meow-tarot-app.locale-preference";
const supportedLocaleSet = new Set<string>(supportedLocales);

type Listener = () => void;

let localePreference: SupportedLocale = getDeviceLocale();
const listeners = new Set<Listener>();

function normalizeLocale(value: unknown): SupportedLocale {
  if (typeof value !== "string" || value.length === 0) {
    return defaultLocale;
  }

  const lowered = value.toLowerCase();

  if (supportedLocaleSet.has(lowered)) {
    return lowered as SupportedLocale;
  }

  const languageCode = lowered.split(/[-_]/, 1)[0];
  if (supportedLocaleSet.has(languageCode)) {
    return languageCode as SupportedLocale;
  }

  return defaultLocale;
}

function parseStoredLocale(value: unknown): SupportedLocale | null {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  const lowered = value.toLowerCase();

  if (supportedLocaleSet.has(lowered)) {
    return lowered as SupportedLocale;
  }

  const languageCode = lowered.split(/[-_]/, 1)[0];
  if (supportedLocaleSet.has(languageCode)) {
    return languageCode as SupportedLocale;
  }

  return null;
}

export function getDeviceLocale(): SupportedLocale {
  const locale = Localization.getLocales()[0]?.languageCode;
  return normalizeLocale(locale);
}

export function getLocalePreference(): SupportedLocale {
  return localePreference;
}

export function subscribeLocalePreference(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function hydrateLocalePreference(): Promise<SupportedLocale> {
  const storedLocale = await AsyncStorage.getItem(localePreferenceStorageKey);
  const nextLocale = parseStoredLocale(storedLocale);

  if (nextLocale && nextLocale !== localePreference) {
    localePreference = nextLocale;
    for (const listener of listeners) {
      listener();
    }
  }

  return localePreference;
}

export async function setLocalePreference(locale: string): Promise<SupportedLocale> {
  const nextLocale = normalizeLocale(locale);
  if (nextLocale === localePreference) {
    await AsyncStorage.setItem(localePreferenceStorageKey, nextLocale);
    return localePreference;
  }

  const previousLocale = localePreference;

  try {
    await AsyncStorage.setItem(localePreferenceStorageKey, nextLocale);
    localePreference = nextLocale;

    for (const listener of listeners) {
      listener();
    }
  } catch (error) {
    localePreference = previousLocale;
    throw error;
  }

  return localePreference;
}
