import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
  type ListRenderItemInfo,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import tarotDataFull from "../../data/tarot-data-full.json";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { colors, radius, spacing, typography } from "../../theme";

import { getCardImageSource } from "../reading/card-assets";
import { getLocalizedCardKeywords, getLocalizedCardMeaning, getLocalizedCardName } from "../reading/reading-utils";

type TarotCard = (typeof tarotDataFull)[number];
type Category = "All" | "Major" | "Wands" | "Cups" | "Swords" | "Pentacles";

const CATEGORY_ORDER: Record<string, number> = {
  Major: 0,
  Wands: 1,
  Cups: 2,
  Swords: 3,
  Pentacles: 4,
};
const ALL_CARDS = (tarotDataFull as TarotCard[]).slice().sort((a, b) => {
  const oa = CATEGORY_ORDER[a.category] ?? 99;
  const ob = CATEGORY_ORDER[b.category] ?? 99;
  if (oa !== ob) return oa - ob;
  return (a.number ?? 0) - (b.number ?? 0);
});
const CATEGORIES: Category[] = ["All", "Major", "Wands", "Cups", "Swords", "Pentacles"];

const categoryLabels: Record<string, Record<Category, string>> = {
  ko: { All: "전체", Major: "메이저", Wands: "완드", Cups: "컵", Swords: "소드", Pentacles: "펜타클" },
  en: { All: "All", Major: "Major", Wands: "Wands", Cups: "Cups", Swords: "Swords", Pentacles: "Pentacles" },
  vi: { All: "Tat ca", Major: "He chinh", Wands: "Gay", Cups: "Coc", Swords: "Kiem", Pentacles: "Xu" },
};

const copy = {
  en: {
    title: "Grimoire",
    subtitle: "Archive of Souls",
    placeholder: "Search card name...",
    upright: "Upright",
    reversed: "Reversed",
    backToList: "Back to list",
    archiveCount: (n: number) => `Total: ${n} Archives`,
  },
  ko: {
    title: "도감",
    subtitle: "영혼의 아카이브",
    placeholder: "카드 이름 검색...",
    upright: "정방향",
    reversed: "역방향",
    backToList: "← 목록으로",
    archiveCount: (n: number) => `전체: ${n} 개의 아카이브`,
  },
  vi: {
    title: "Tri tue bai",
    subtitle: "Kho luu tru linh hon",
    placeholder: "Tim ten la bai...",
    upright: "Chieu xuoi",
    reversed: "Nguoc chieu",
    backToList: "Quay lai",
    archiveCount: (n: number) => `Tong: ${n} la bai`,
  },
} as const;

function getCardNumberLabel(card: TarotCard): string {
  if (card.category === "Major") return `No. ${card.number}`;
  return `${card.category.charAt(0)}${card.number}`;
}

// ─── CardItem ────────────────────────────────────────────────────────────────

type CardItemProps = {
  card: TarotCard;
  imageHeight: number;
  onPress: () => void;
};

function CardItem({ card, imageHeight, onPress }: CardItemProps) {
  const locale = getCurrentLocale();
  const name = getLocalizedCardName(card, locale);
  const numberLabel = getCardNumberLabel(card);

  return (
    <Pressable style={styles.cardItem} onPress={onPress}>
      <View style={styles.cardImageBox}>
        <Image
          source={getCardImageSource(card.image_url)}
          style={[styles.cardImage, { height: imageHeight }]}
          resizeMode="cover"
        />
      </View>
      <View style={styles.cardMeta}>
        <Text style={styles.cardNumber}>{numberLabel}</Text>
        <Text style={styles.cardName} numberOfLines={1}>{name}</Text>
      </View>
    </Pressable>
  );
}

// ─── CardModal ───────────────────────────────────────────────────────────────

type CardModalProps = {
  card: TarotCard | null;
  visible: boolean;
  onClose: () => void;
};

function CardModal({ card, visible, onClose }: CardModalProps) {
  const locale = getCurrentLocale();
  const modalCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);

  if (!card) return null;

  const name = getLocalizedCardName(card, locale);
  const numberLabel = getCardNumberLabel(card);
  const uprightMeaning = getLocalizedCardMeaning(card, locale, false) ?? "";
  const reversedMeaning = getLocalizedCardMeaning(card, locale, true) ?? "";
  const uprightKeywords = getLocalizedCardKeywords(card, locale, false) ?? [];
  const reversedKeywords = getLocalizedCardKeywords(card, locale, true) ?? [];

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.modalRoot} edges={["top", "bottom", "left", "right"]}>
        <Pressable style={styles.modalBackBtn} onPress={onClose}>
          <Text style={styles.modalBackText}>{modalCopy.backToList}</Text>
        </Pressable>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.modalImageWrapper}>
            <Image
              source={getCardImageSource(card.image_url)}
              style={styles.modalImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.modalNumber}>{numberLabel}</Text>
          <Text style={styles.modalCardName}>{name}</Text>
          <View style={styles.modalDivider} />

          <View style={[styles.meaningSection, styles.uprightSection]}>
            <Text style={styles.sectionTitle}>☀️ {modalCopy.upright}</Text>
            {uprightKeywords.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.keywordRow}>
                {uprightKeywords.map((kw, i) => (
                  <View key={i} style={styles.keywordBadge}>
                    <Text style={styles.keywordText}>{kw}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
            {uprightMeaning ? <Text style={styles.meaningText}>{uprightMeaning}</Text> : null}
          </View>

          <View style={[styles.meaningSection, styles.reversedSection]}>
            <Text style={styles.sectionTitle}>🌙 {modalCopy.reversed}</Text>
            {reversedKeywords.length > 0 && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.keywordRow}>
                {reversedKeywords.map((kw, i) => (
                  <View key={i} style={[styles.keywordBadge, styles.keywordBadgeReversed]}>
                    <Text style={[styles.keywordText, styles.keywordTextReversed]}>{kw}</Text>
                  </View>
                ))}
              </ScrollView>
            )}
            {reversedMeaning ? <Text style={styles.meaningText}>{reversedMeaning}</Text> : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

// ─── EncyclopediaScreen ───────────────────────────────────────────────────────

export function EncyclopediaScreen() {
  const { width: screenWidth } = useWindowDimensions();
  const locale = getCurrentLocale();
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const catLabels = useMemo(() => categoryLabels[locale] ?? categoryLabels.en, [locale]);

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [selectedCard, setSelectedCard] = useState<TarotCard | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Calculate card width & image height for 2-column grid
  const HORIZONTAL_PADDING = spacing.lg * 2;
  const COLUMN_GAP = spacing.sm;
  const cardWidth = (screenWidth - HORIZONTAL_PADDING - COLUMN_GAP) / 2;
  const imageHeight = Math.round(cardWidth * 1.6);

  const isSearching = query.trim().length > 0;

  const filteredCards = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (normalized) {
      return ALL_CARDS.filter((card) =>
        getLocalizedCardName(card, locale).toLowerCase().includes(normalized),
      );
    }
    if (activeCategory === "All") return ALL_CARDS;
    return ALL_CARDS.filter((card) => card.category === activeCategory);
  }, [locale, query, activeCategory]);

  const openCardModal = useCallback((card: TarotCard) => {
    setSelectedCard(card);
    setModalVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalVisible(false);
  }, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<TarotCard>) => (
      <CardItem card={item} imageHeight={imageHeight} onPress={() => openCardModal(item)} />
    ),
    [imageHeight, openCardModal],
  );

  const keyExtractor = useCallback((card: TarotCard) => card.image_url, []);

  const ListHeader = useMemo(
    () => (
        <View style={styles.listHeader}>
          <View style={styles.header}>
            <View style={styles.titleWrapper}>
              <Text style={styles.title}>{screenCopy.title}</Text>
            </View>
            <Text style={styles.subtitle}>{screenCopy.subtitle}</Text>
          </View>

        <TextInput
          accessibilityLabel={screenCopy.placeholder}
          placeholder={screenCopy.placeholder}
          placeholderTextColor={colors.mutedText}
          value={query}
          onChangeText={setQuery}
          style={styles.input}
        />

        {!isSearching && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryRow}
            contentContainerStyle={styles.categoryContent}
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <Pressable
                  key={cat}
                  style={[styles.categoryBtn, isActive && styles.categoryBtnActive]}
                  onPress={() => setActiveCategory(cat)}
                >
                  <Text style={[styles.categoryBtnText, isActive && styles.categoryBtnTextActive]}>
                    {catLabels[cat]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        <Text style={styles.archiveCount}>{screenCopy.archiveCount(filteredCards.length)}</Text>
      </View>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [screenCopy, query, isSearching, activeCategory, catLabels, filteredCards.length],
  );

  return (
    <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
      <FlatList
        data={filteredCards}
        numColumns={2}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={ListHeader}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.flatListContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />

      <CardModal card={selectedCard} visible={modalVisible} onClose={closeModal} />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const ACCENT = "#D4AF37";
const PURPLE = "#7b5ea7";

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "transparent",
  },
  flatListContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
    gap: spacing.md,  // web: gap-3 = 12px
  },
  columnWrapper: {
    gap: spacing.md,  // web: gap-3 = 12px
  },
  listHeader: {
    gap: spacing.md,
    paddingTop: spacing["4xl"],
    paddingBottom: spacing.md,
  },
  header: {
    gap: spacing.sm,
    alignItems: "center",
  },
  titleWrapper: {
    paddingBottom: spacing.sm,        // web: pb-2 = 8px
    borderBottomWidth: 1,             // web: border-b
    borderBottomColor: ACCENT,        // web: border-[--mystic-gold]
    alignSelf: "center",
  },
  title: {
    color: ACCENT,
    fontSize: typography.title.fontSize,
    fontWeight: "700",
    lineHeight: typography.title.lineHeight,
    textAlign: "center",
    letterSpacing: 1,
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: typography.caption.fontSize,
    lineHeight: typography.body.lineHeight,
    textAlign: "center",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  archiveCount: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "500",
  },
  input: {
    minHeight: 44,
    borderRadius: radius.sm,  // web: rounded-lg = 8px
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",    // web: border-white/10
    backgroundColor: "rgba(0,0,0,0.3)",     // web: bg-black/30
    color: colors.text,
    paddingHorizontal: spacing.lg,           // web: px-4 = 16px
    paddingVertical: spacing.md,             // web: py-3 = 12px
    fontSize: typography.body.fontSize,
  },
  categoryRow: {
    flexGrow: 0,
  },
  categoryContent: {
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  categoryBtn: {
    paddingHorizontal: spacing.lg,  // web: px-4 = 16px
    paddingVertical: 6,             // web: py-1.5 = 6px
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  categoryBtnActive: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  categoryBtnText: {
    color: "#c4b5fd",              // web: text-purple-300
    fontSize: 10,                  // web: text-[10px]
    fontWeight: "700",             // web: font-bold
    textTransform: "uppercase",    // web: uppercase
    letterSpacing: 0.5,
  },
  categoryBtnTextActive: {
    color: "#000000",
  },
  cardItem: {
    flex: 1,
  },
  cardImageBox: {
    borderRadius: radius.sm,              // web: rounded-lg = 8px
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)", // web: border-white/5
    backgroundColor: "rgba(255,255,255,0.05)",
  },
  cardImage: {
    width: "100%",
  },
  cardMeta: {
    marginTop: spacing.md,   // web: mt-3 = 12px
    alignItems: "center",
    gap: 4,
  },
  cardNumber: {
    color: ACCENT,
    fontSize: 9,             // web: text-[9px]
    fontWeight: "700",
    letterSpacing: 1,        // web: tracking-[0.1em]
    textTransform: "uppercase", // web: uppercase class
  },
  cardName: {
    color: colors.text,
    fontSize: 12,            // web: text-xs = 12px
    fontWeight: "400",
    lineHeight: 16,
    textAlign: "center",
  },
  // Modal
  modalRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalBackBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  modalBackText: {
    color: ACCENT,
    fontSize: typography.body.fontSize,
    fontWeight: "500",
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 60,
    alignItems: "center",
    gap: spacing.sm,
  },
  modalImageWrapper: {
    width: "70%",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  modalImage: {
    width: "100%",
    aspectRatio: 2 / 3,
    borderRadius: radius.md,
  },
  modalNumber: {
    color: ACCENT,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 2,
    textTransform: "uppercase",  // web: uppercase class → "NO. 0" 표시
  },
  modalCardName: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 34,
  },
  modalDivider: {
    width: "100%",
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  meaningSection: {
    width: "100%",
    paddingLeft: spacing.md,
    gap: spacing.sm,
  },
  uprightSection: {
    borderLeftWidth: 2,
    borderLeftColor: ACCENT,
  },
  reversedSection: {
    borderLeftWidth: 2,
    borderLeftColor: PURPLE,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  keywordRow: {
    flexGrow: 0,
  },
  keywordBadge: {
    backgroundColor: "rgba(212,175,55,0.15)",
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.4)",
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.xs,
  },
  keywordBadgeReversed: {
    backgroundColor: "rgba(123,94,167,0.15)",
    borderColor: "rgba(123,94,167,0.4)",
  },
  keywordText: {
    color: ACCENT,
    fontSize: 12,
    fontWeight: "500",
  },
  keywordTextReversed: {
    color: PURPLE,
  },
  meaningText: {
    color: colors.mutedText,
    fontSize: typography.body.fontSize,
    lineHeight: 24,
  },
});

export default EncyclopediaScreen;
