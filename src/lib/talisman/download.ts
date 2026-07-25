import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Image, type ImageSourcePropType, Platform, Share } from "react-native";

export type TalismanDownloadMode = "card" | "full";

export interface TalismanDownloadOptions {
  imageUrl: string;
  explanation?: string;
  title?: string;
  mode?: TalismanDownloadMode;
}

function getImageExtension(url: string): string {
  const match = url.match(/\.(png|jpe?g|webp|gif)(\?|$)/i);
  return match ? match[1].toLowerCase() : "png";
}

function sanitizeFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40) || "talisman";
}

export async function downloadRemoteImageToCache(imageUrl: string, filename: string): Promise<string> {
  if (!imageUrl) {
    throw new Error("No image URL");
  }

  if (imageUrl.startsWith("file://")) {
    return imageUrl;
  }

  const ext = getImageExtension(imageUrl);
  const dest = `${FileSystem.cacheDirectory}${filename}.${ext}`;
  const result = await FileSystem.downloadAsync(imageUrl, dest);

  if (result.status !== 200) {
    throw new Error(`Download failed (${result.status})`);
  }

  return result.uri;
}

/** Resolve bundled RN assets or remote URLs to a local shareable URI. */
export async function resolveShareableImageUri(
  source: ImageSourcePropType | string,
  filename: string,
): Promise<string> {
  if (typeof source === "string") {
    return downloadRemoteImageToCache(source, filename);
  }

  const resolved = Image.resolveAssetSource(source);
  if (resolved.uri) {
    if (resolved.uri.startsWith("http")) {
      return downloadRemoteImageToCache(resolved.uri, filename);
    }
    return resolved.uri;
  }

  throw new Error("Unable to resolve image source");
}

/** Legacy helper used by talisman-screen. */
export async function downloadTalismanUrl(imageUrl: string, filename = "meow-talisman.jpg") {
  if (!imageUrl) return;

  if (Platform.OS === "web") {
    await Share.share({ url: imageUrl, message: imageUrl });
    return;
  }

  const localUri = await downloadRemoteImageToCache(imageUrl, filename.replace(/\.[^.]+$/, ""));

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(localUri);
  } else {
    await Share.share({ url: localUri });
  }
}

export async function downloadTalismanCard(
  options: TalismanDownloadOptions,
  onStart?: () => void,
  onSuccess?: () => void,
  onError?: (error: Error) => void,
): Promise<void> {
  try {
    onStart?.();

    const { imageUrl, explanation = "", mode = "full", title = "talisman" } = options;
    const safeName = sanitizeFilename(title);
    const localUri = await downloadRemoteImageToCache(
      imageUrl,
      `meow_talisman_${mode}_${safeName}_${Date.now()}`,
    );

    const sharingAvailable = await Sharing.isAvailableAsync();
    if (!sharingAvailable) {
      throw new Error("Sharing is not available on this device");
    }

    if (mode === "full" && explanation.trim()) {
      const sidecarPath = `${FileSystem.cacheDirectory}${safeName}_explanation_${Date.now()}.txt`;
      await FileSystem.writeAsStringAsync(sidecarPath, explanation.replace(/\*\*/g, ""), {
        encoding: FileSystem.EncodingType.UTF8,
      });
    }

    await Sharing.shareAsync(localUri, {
      mimeType: "image/png",
      dialogTitle: title,
      UTI: "public.png",
    });

    onSuccess?.();
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)));
  }
}

export interface TalismanShareOptions extends TalismanDownloadOptions {
  shareTitle?: string;
  shareText?: string;
}

export async function shareTalismanCard(
  options: TalismanShareOptions,
  onStart?: () => void,
  onSuccess?: () => void,
  onError?: (error: Error) => void,
): Promise<void> {
  try {
    onStart?.();

    const {
      imageUrl,
      explanation = "",
      title = "talisman",
      shareTitle = title,
      shareText = "",
    } = options;

    const localUri = await downloadRemoteImageToCache(imageUrl, `meow_talisman_share_${Date.now()}`);
    const plainExplanation = explanation.replace(/\*\*/g, "");
    const message = [shareText, plainExplanation].filter(Boolean).join("\n\n");

    const sharingAvailable = await Sharing.isAvailableAsync();
    if (sharingAvailable) {
      await Sharing.shareAsync(localUri, {
        mimeType: "image/png",
        dialogTitle: shareTitle,
        UTI: "public.png",
      });
      onSuccess?.();
      return;
    }

    await Share.share({
      title: shareTitle,
      message: message ? `${message}\n\n${imageUrl}` : imageUrl,
      url: localUri,
    });
    onSuccess?.();
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error(String(err)));
  }
}
