import tarotDataFull from "../../data/tarot-data-full.json";

type TarotCard = (typeof tarotDataFull)[number];

function getSeed(date: Date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function getDailyHomeSpread(date = new Date()): TarotCard[] {
  const total = tarotDataFull.length;
  if (total === 0) {
    return [];
  }

  const seed = getSeed(date);
  const startIndex = seed % total;
  const step = 17;

  return Array.from({ length: 4 }, (_, index) => tarotDataFull[(startIndex + index * step) % total]);
}
