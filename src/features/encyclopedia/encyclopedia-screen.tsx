import { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, TextInput, View } from "react-native";

import tarotDataFull from "../../data/tarot-data-full.json";
import { Badge } from "../../components/primitives/badge";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { colors, radius, spacing, typography } from "../../theme";

import { getCardImageSource } from "../reading/card-assets";
import { getLocalizedCardMeaning, getLocalizedCardName } from "../reading/reading-utils";

const cards = tarotDataFull;

const copy = {
  en: {
    title: "Grimoire",
    subtitle: "All 78 cards in one archive.",
    placeholder: "Search card name...",
  },
  ko: {
    title: "그리모어",
    subtitle: "78장의 카드를 한곳에서 살펴보세요.",
    placeholder: "카드 이름 검색...",
  },
  vi: {
    title: "Grimoire",
    subtitle: "Kham pha toan bo 78 la bai.",
    placeholder: "Tim ten la bai...",
  },
} as const;

export function EncyclopediaScreen() {
  const locale = getCurrentLocale();
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(cards[0]?.image_url ?? "");

  const filteredCards = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    if (!normalized) {
      return cards;
    }

    return cards.filter((card) => getLocalizedCardName(card, locale).toLowerCase().includes(normalized));
  }, [locale, query]);

  const selectedCard = filteredCards.find((card) => card.image_url === selectedId) ?? filteredCards[0] ?? cards[0];

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.header}>
        <Badge tone="accent">{screenCopy.title}</Badge>
        <Heading level={1}>{screenCopy.title}</Heading>
        <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
      </View>

      <TextInput
        accessibilityLabel={screenCopy.placeholder}
        placeholder={screenCopy.placeholder}
        placeholderTextColor={colors.mutedText}
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />

      {selectedCard ? (
        <Card style={styles.detailCard}>
          <Image source={getCardImageSource(selectedCard.image_url)} style={styles.detailImage} />
          <Badge tone="accent">
            {selectedCard.category} · #{String(selectedCard.number).padStart(2, "0")}
          </Badge>
          <Heading level={2}>{getLocalizedCardName(selectedCard, locale)}</Heading>
          <LocalizedText muted>{getLocalizedCardMeaning(selectedCard, locale, false)}</LocalizedText>
        </Card>
      ) : null}

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filteredCards.map((card) => (
          <Card key={card.image_url} style={styles.listCard} onTouchEnd={() => setSelectedId(card.image_url)}>
            <LocalizedText muted>{card.category}</LocalizedText>
            <LocalizedText>{getLocalizedCardName(card, locale)}</LocalizedText>
          </Card>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["2xl"],
  },
  header: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontFamily: typography.fontFamily.default,
  },
  detailCard: {
    backgroundColor: colors.surfaceAlt,
  },
  detailImage: {
    width: "100%",
    aspectRatio: 0.68,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundElevated,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  listCard: {
    backgroundColor: colors.surface,
  },
});

export default EncyclopediaScreen;
