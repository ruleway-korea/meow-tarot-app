import type { ImageSourcePropType } from "react-native";

import { bundledCardImages } from "./generated-card-image-map";

export function getCardImageSource(imagePath: string): ImageSourcePropType {
  return bundledCardImages[imagePath] ?? { uri: imagePath };
}

export function hasBundledCardImage(imagePath: string): boolean {
  return imagePath in bundledCardImages;
}
