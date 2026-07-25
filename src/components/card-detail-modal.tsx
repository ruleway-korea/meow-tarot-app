import { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { getCurrentLocale, t } from "../lib/i18n/runtime";
import {
  downloadReadingCard,
  getDefaultReadingShareConfig,
  shareReadingCard,
} from "../lib/reading/share";
import { getCardImageSource } from "../features/reading/card-assets";
import { colors, radius, spacing } from "../theme";

import { MarkdownViewer } from "./markdown-viewer";
import { LocalizedText } from "./primitives/localized-text";

type CardItem = { name: string; image: string; isReversed?: boolean };

type Props = {
  visible: boolean;
  cards: CardItem[];
  interpretation?: string;
  onClose: () => void;
  onToast?: (message: string, type?: "success" | "error" | "info") => void;
};

export function CardDetailModal({ visible, cards, interpretation, onClose, onToast }: Props) {
  const locale = getCurrentLocale();
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const toast = (message: string, type: "success" | "error" | "info" = "info") => {
    onToast?.(message, type);
  };

  const buildShareOptions = (mode: "card" | "full") => ({
    cards,
    interpretation: interpretation ?? "",
    mode,
    headerTitle: t("Chat.share_title", "Meow Tarot Reading"),
    subTitle:
      cards.length === 1
        ? cards[0].isReversed
          ? `${cards[0].name} (${t("Result.reversed_pos", "Reversed")})`
          : cards[0].name
        : locale === "ko"
          ? "✨ 신비로운 타로 내역 🐾"
          : "✨ Mystical Reading 🐾",
    locale,
  });

  const handleDownload = (mode: "card" | "full") => {
    setShowDownloadMenu(false);
    toast(t("Talisman.preparing_card", "Preparing..."), "info");
    setTimeout(() => {
      downloadReadingCard(
        buildShareOptions(mode),
        undefined,
        () => toast(t("Talisman.save_success", "Saved"), "success"),
        (err) => toast(err.message, "error"),
      );
    }, 300);
  };

  const handleShare = () => {
    const shareConfig = {
      ...getDefaultReadingShareConfig(locale),
      title: t("Chat.share_title", "Meow Tarot Reading"),
      text: t("Chat.share_text", "Check out my tarot reading"),
    };
    shareReadingCard(
      buildShareOptions("full"),
      shareConfig,
      () => toast(t("Talisman.preparing_share", "Preparing share..."), "info"),
      () => toast(t("Chat.share_success", "Shared"), "success"),
      (err) => toast(err.message, "error"),
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <ScrollView contentContainerStyle={styles.content}>
            {cards.map((card) => (
              <View key={card.image} style={styles.cardBlock}>
                <Image
                  source={getCardImageSource(card.image)}
                  style={[styles.image, card.isReversed && styles.reversed]}
                />
                <LocalizedText style={styles.name}>{card.name}</LocalizedText>
                {card.isReversed ? (
                  <LocalizedText muted style={styles.reversedLabel}>
                    {t("Result.reversed_pos", "Reversed")}
                  </LocalizedText>
                ) : null}
              </View>
            ))}
            {interpretation ? (
              <View style={styles.interpretationBlock}>
                <MarkdownViewer content={interpretation} />
              </View>
            ) : null}

            {interpretation ? (
              <View style={styles.actionRow}>
                {showDownloadMenu ? (
                  <View style={styles.downloadMenu}>
                    <LocalizedText style={styles.downloadMenuTitle}>
                      {t("Common.download_options", "Download options")}
                    </LocalizedText>
                    <Pressable style={styles.downloadMenuItem} onPress={() => handleDownload("card")}>
                      <LocalizedText style={styles.downloadMenuText}>
                        🎴 {t("Common.mode_card", "Card only")}
                      </LocalizedText>
                    </Pressable>
                    <Pressable style={styles.downloadMenuItem} onPress={() => handleDownload("full")}>
                      <LocalizedText style={styles.downloadMenuText}>
                        📜 {t("Common.mode_full", "Full reading")}
                      </LocalizedText>
                    </Pressable>
                  </View>
                ) : null}
                <Pressable style={styles.actionButton} onPress={() => setShowDownloadMenu((v) => !v)}>
                  <LocalizedText style={styles.actionButtonText}>
                    {t("Talisman.save_image", "Save image")}
                  </LocalizedText>
                </Pressable>
                <Pressable style={styles.actionButton} onPress={handleShare}>
                  <LocalizedText style={styles.actionButtonText}>
                    {t("Chat.share_reading", "Share")}
                  </LocalizedText>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    padding: spacing.lg,
  },
  sheet: {
    maxHeight: "85%",
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  content: { gap: spacing.lg, alignItems: "center" },
  cardBlock: { alignItems: "center", gap: spacing.sm, width: "100%" },
  image: { width: "70%", aspectRatio: 0.68, borderRadius: radius.lg },
  reversed: { transform: [{ rotate: "180deg" }] },
  name: { fontSize: 18, fontWeight: "700", color: colors.accent, textAlign: "center" },
  reversedLabel: { fontSize: 12 },
  interpretationBlock: { width: "100%" },
  actionRow: {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "center",
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    position: "relative",
  },
  downloadMenu: {
    position: "absolute",
    bottom: "100%",
    left: spacing.md,
    right: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.backgroundElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    overflow: "hidden",
    zIndex: 10,
  },
  downloadMenuTitle: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: 10,
    fontWeight: "800",
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1,
    backgroundColor: "rgba(212,175,55,0.1)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(212,175,55,0.2)",
  },
  downloadMenuItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  downloadMenuText: {
    fontSize: 12,
    color: colors.text,
  },
  actionButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionButtonText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.mutedText,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});

export default CardDetailModal;
