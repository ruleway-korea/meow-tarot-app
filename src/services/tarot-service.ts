import tarotDataFull from "../data/tarot-data-full.json";

export interface TarotCard {
  id: string;
  name_en: string;
  name_kr: string;
  name_vn: string;
  category: string;
  number: number;
  image_url: string;
  upright_meaning_en: string;
  upright_meaning_kr: string;
  upright_meaning_vn: string;
  upright_keywords_en: string[];
  upright_keywords_kr: string[];
  upright_keywords_vn: string[];
  reversed_meaning_en: string;
  reversed_meaning_kr: string;
  reversed_meaning_vn: string;
  reversed_keywords_en: string[];
  reversed_keywords_kr: string[];
  reversed_keywords_vn: string[];
}

const categoryOrder: Record<string, number> = {
  Major: 0,
  Wands: 1,
  Cups: 2,
  Swords: 3,
  Pentacles: 4,
};

const cardsWithIds = (tarotDataFull as Array<Omit<TarotCard, "id"> & { id?: string }>).map((card) => ({
  ...card,
  id: card.id || `${card.category}-${card.number}`,
})) as TarotCard[];

export const tarotService = {
  async fetchCards({
    page = 0,
    pageSize = 20,
    category = "All",
    search = "",
  }: {
    page?: number;
    pageSize?: number;
    category?: string;
    search?: string;
  } = {}) {
    const normalizedSearch = search.toLowerCase();
    const filteredCards = cardsWithIds
      .filter((card) => category === "All" || card.category === category)
      .filter((card) => {
        if (!search) return true;
        return card.name_en.toLowerCase().includes(normalizedSearch) || card.name_kr.includes(search) || card.name_vn.includes(search);
      })
      .sort((left, right) => {
        if (left.category !== right.category) {
          return (categoryOrder[left.category] ?? 99) - (categoryOrder[right.category] ?? 99);
        }

        return left.number - right.number;
      });

    const from = page * pageSize;
    const to = from + pageSize;

    return {
      cards: filteredCards.slice(from, to),
      totalCount: filteredCards.length,
      hasMore: to < filteredCards.length,
    };
  },

  async getAllCards() {
    return [...cardsWithIds];
  },

  async getCardById(id: string) {
    const card = cardsWithIds.find((item) => item.id === id || `${item.category}-${item.number}` === id);

    if (!card) {
      throw new Error(`Card not found with ID: ${id}`);
    }

    return card;
  },

  getCard(category: string, number: number) {
    return cardsWithIds.find((card) => card.category === category && card.number === number) ?? null;
  },
};
