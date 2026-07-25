import { Share } from "react-native";

export async function shareTalismanUrl(imageUrl: string, title: string, message: string) {
  await Share.share({
    title,
    message: `${title}\n\n${message}\n\n${imageUrl}`,
    url: imageUrl,
  });
}
