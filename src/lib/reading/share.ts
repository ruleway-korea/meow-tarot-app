import * as Sharing from "expo-sharing";
import { Platform, Share } from "react-native";

import { getCurrentLocale } from "../i18n/runtime";
import { resolveShareableImageUri } from "../talisman/download";

export interface ReadingShareOptions {
  cards: Array<{ name: string; image: string; isReversed?: boolean }>;
  interpretation: string;
  headerTitle?: string;
  subTitle?: string;
  statusLabel?: string;
  mode?: "card" | "full";
  locale?: string;
}

export interface ReadingShareConfig {
  title: string;
  text: string;
  fallbackUrl?: string;
}

function stripMarkdown(text: string): string {
  return text.replace(/\*\*/g, "").replace(/[#*_`]/g, "").trim();
}

function buildShareMessage(options: ReadingShareOptions, shareConfig: ReadingShareConfig): string {
  const plain = stripMarkdown(options.interpretation);
  const header = options.headerTitle ?? shareConfig.title;
  const parts = [header, shareConfig.text, plain].filter(Boolean);
  if (shareConfig.fallbackUrl) {
    parts.push(shareConfig.fallbackUrl);
  }
  return parts.join("\n\n");
}

async function shareCardImage(localUri: string, dialogTitle: string): Promise<void> {
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(localUri, {
      mimeType: "image/png",
      dialogTitle,
      UTI: "public.png",
    });
    return;
  }

  await Share.share({ title: dialogTitle, url: localUri });
}

export async function downloadReadingCard(
  options: ReadingShareOptions,
  onStart?: () => void,
  onSuccess?: () => void,
  onError?: (error: Error) => void,
): Promise<void> {
  try {
    onStart?.();
    const card = options.cards[0];
    if (!card?.image) {
      throw new Error("No card image");
    }

    const localUri = await resolveShareableImageUri(
      card.image,
      `meow_reading_${options.mode ?? "full"}_${Date.now()}`,
    );

    if (Platform.OS === "web") {
      await Share.share({
        title: options.headerTitle ?? "Meow Tarot",
        message: buildShareMessage(options, {
          title: options.headerTitle ?? "Meow Tarot",
          text: options.subTitle ?? card.name,
        }),
        url: localUri,
      });
      onSuccess?.();
      return;
    }

    await shareCardImage(localUri, options.headerTitle ?? "Meow Tarot");
    onSuccess?.();
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)));
  }
}

export async function shareReadingCard(
  options: ReadingShareOptions,
  shareConfig: ReadingShareConfig,
  onStart?: () => void,
  onSuccess?: () => void,
  onError?: (error: Error) => void,
): Promise<void> {
  try {
    onStart?.();
    const card = options.cards[0];
    if (!card?.image) {
      throw new Error("No card image");
    }

    const message = buildShareMessage(options, shareConfig);
    const localUri = await resolveShareableImageUri(card.image, `meow_reading_share_${Date.now()}`);

    if (Platform.OS === "web") {
      await Share.share({ title: shareConfig.title, message, url: localUri });
      onSuccess?.();
      return;
    }

    const sharingAvailable = await Sharing.isAvailableAsync();
    if (sharingAvailable) {
      await Sharing.shareAsync(localUri, {
        mimeType: "image/png",
        dialogTitle: shareConfig.title,
        UTI: "public.png",
      });
      onSuccess?.();
      return;
    }

    await Share.share({ title: shareConfig.title, message, url: localUri });
    onSuccess?.();
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)));
  }
}

export function getDefaultReadingShareConfig(locale = getCurrentLocale()): ReadingShareConfig {
  if (locale === "ko") {
    return {
      title: "미오의 타로",
      text: "✨ 신비로운 타로 내역 🐾",
      fallbackUrl: "https://meowtarot.app",
    };
  }
  if (locale === "vi") {
    return {
      title: "Meow Tarot",
      text: "✨ Bài đọc huyền bí 🐾",
      fallbackUrl: "https://meowtarot.app/vi",
    };
  }
  return {
    title: "Meow Tarot",
    text: "✨ Mystical Reading 🐾",
    fallbackUrl: "https://meowtarot.app/en",
  };
}
