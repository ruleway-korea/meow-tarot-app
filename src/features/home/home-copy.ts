import type tarotDataFull from "../../data/tarot-data-full.json";
import { t } from "../../lib/i18n/runtime";
import type { SupportedLocale } from "../../lib/i18n/locales";

type TarotCard = (typeof tarotDataFull)[number];

export function getHomeSpreadCopy() {
  return {
    eyebrow: t("Result.daily_title"),
    title: t("Result.meo_wisdom"),
  };
}

export function getLocalizedTarotCardName(card: TarotCard, locale: SupportedLocale) {
  switch (locale) {
    case "ko":
      return card.name_kr || card.name_en || card.name_vn;
    case "vi":
      return card.name_vn || card.name_en || card.name_kr;
    default:
      return card.name_en || card.name_kr || card.name_vn;
  }
}
