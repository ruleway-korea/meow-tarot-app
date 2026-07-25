import * as WebBrowser from "expo-web-browser";
import { Linking, Platform } from "react-native";

export const WEB_APP_ORIGIN = "https://meowtarot.app";

export function getWebPricingUrl(locale: string, packageId?: string): string {
  const base = `${WEB_APP_ORIGIN}/${locale}/pricing`;
  if (!packageId) return base;
  return `${base}?package=${encodeURIComponent(packageId)}`;
}

export async function openWebPayPalCheckout(
  locale: string,
  packageId?: string,
): Promise<WebBrowser.WebBrowserResult | void> {
  const url = getWebPricingUrl(locale, packageId);

  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    return;
  }

  const canOpen = await Linking.canOpenURL(url);
  if (!canOpen) {
    throw new Error("Cannot open checkout URL");
  }

  return WebBrowser.openBrowserAsync(url, {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
    enableBarCollapsing: true,
    showInRecents: true,
  });
}
