function envInt(key: string, fallback: number): number {
  const raw = process.env[key]?.trim();
  if (!raw) return fallback;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

export const DAILY_FREE_CREDITS = envInt("EXPO_PUBLIC_DAILY_FREE_CREDITS", 300);
export const AD_REWARD_CREDITS = envInt("EXPO_PUBLIC_AD_REWARD_CREDITS", DAILY_FREE_CREDITS);

export const SINGLE_CARD_COST = envInt("EXPO_PUBLIC_SINGLE_CARD_COST", 300);
export const THREE_CARD_COST = envInt("EXPO_PUBLIC_THREE_CARD_COST", 500);
export const MONTHLY_READING_COST = envInt("EXPO_PUBLIC_MONTHLY_READING_COST", 100);
export const MONTHLY_READING_EXTRA_COST = envInt("EXPO_PUBLIC_MONTHLY_READING_EXTRA_COST", 500);
export const YEARLY_READING_COST = envInt("EXPO_PUBLIC_YEARLY_READING_COST", 1000);
export const TALISMAN_GENERATION_COST = envInt("EXPO_PUBLIC_TALISMAN_GENERATION_COST", 1000);
