export type CardOrientation = "upright" | "reversed";

export function getOrientationCode(isReversed: boolean): CardOrientation {
  return isReversed ? "reversed" : "upright";
}

/** API payload: logic uses codes/boolean only. UI labels stay locale-specific elsewhere. */
export function buildOrientationPayload(isReversed: boolean) {
  return {
    isReversed,
    orientation: getOrientationCode(isReversed),
  };
}
