import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { t } from "../lib/i18n/runtime";
import { downloadTalismanCard, shareTalismanCard } from "../lib/talisman/download";
import { colors, radius, spacing } from "../theme";

import { Button } from "./primitives/button";
import { LocalizedText } from "./primitives/localized-text";

type TalismanModalProps = {
  visible: boolean;
  onClose: () => void;
  imageUrl: string;
  title: string;
  explanation?: string;
  onToast?: (message: string, type?: "success" | "error" | "info") => void;
};

export function TalismanModal({
  visible,
  onClose,
  imageUrl,
  title,
  explanation = "",
  onToast,
}: TalismanModalProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [displayUrl, setDisplayUrl] = useState(imageUrl);
  const [isLoadingImage, setIsLoadingImage] = useState(false);

  useEffect(() => {
    if (!visible) {
      setShowDownloadMenu(false);
      setDisplayUrl("");
      return;
    }

    setDisplayUrl(imageUrl);
    if (!imageUrl) return;

    let cancelled = false;
    setIsLoadingImage(true);

    (async () => {
      try {
        const { downloadRemoteImageToCache } = await import("../lib/talisman/download");
        const local = await downloadRemoteImageToCache(imageUrl, `talisman_preview_${Date.now()}`);
        if (!cancelled) setDisplayUrl(local);
      } catch {
        if (!cancelled) setDisplayUrl(imageUrl);
      } finally {
        if (!cancelled) setIsLoadingImage(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visible, imageUrl]);

  const handleDownload = (mode: "card" | "full") => {
    setShowDownloadMenu(false);
    onToast?.(t("Talisman.preparing_card", "Preparing..."), "info");

    setTimeout(() => {
      downloadTalismanCard(
        {
          imageUrl,
          explanation,
          title,
          mode,
        },
        undefined,
        () => onToast?.(t("Talisman.save_success", "Saved!"), "success"),
        (err) => onToast?.(err.message || t("Talisman.save_fail", "Save failed"), "error"),
      );
    }, 300);
  };

  const handleShare = () => {
    onToast?.(t("Talisman.preparing_share", "Preparing share..."), "info");

    shareTalismanCard(
      {
        imageUrl,
        explanation,
        title,
        shareTitle: t("Talisman.share_title", "Meow Talisman"),
        shareText: t("Talisman.share_text", "My talisman"),
      },
      undefined,
      () => onToast?.(t("Talisman.share_success", "Shared!"), "success"),
      (err) => onToast?.(err.message || t("Talisman.share_fail", "Share failed"), "error"),
    );
  };

  if (!visible) {
    return null;
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <Pressable style={styles.closeBtn} onPress={onClose} accessibilityRole="button">
            <LocalizedText style={styles.closeText}>✕</LocalizedText>
          </Pressable>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.imageFrame}>
              {isLoadingImage || !displayUrl ? (
                <View style={styles.imageLoading}>
                  <ActivityIndicator color={colors.accent} />
                  <LocalizedText muted style={styles.loadingLabel}>
                    {t("Talisman.preparing_card", "Loading...")}
                  </LocalizedText>
                </View>
              ) : (
                <Image source={{ uri: displayUrl }} style={styles.image} resizeMode="cover" />
              )}
            </View>

            <View style={styles.textBlock}>
              <LocalizedText style={styles.title}>{title}</LocalizedText>
              {explanation ? (
                <LocalizedText style={styles.explanation}>{explanation}</LocalizedText>
              ) : null}
            </View>

            <View style={styles.actions}>
              {showDownloadMenu ? (
                <View style={styles.downloadMenu}>
                  <LocalizedText style={styles.downloadMenuTitle}>
                    {t("Common.download_options", "Download options")}
                  </LocalizedText>
                  <Button variant="secondary" onPress={() => handleDownload("card")}>
                    {`🎴 ${t("Common.mode_card", "Card only")}`}
                  </Button>
                  <Button variant="secondary" onPress={() => handleDownload("full")}>
                    {`📜 ${t("Common.mode_full", "Card + reading")}`}
                  </Button>
                </View>
              ) : null}

              <View style={styles.actionRow}>
                <Button variant="secondary" onPress={() => setShowDownloadMenu((v) => !v)} style={styles.actionBtn}>
                  {t("Talisman.save_image", "Save image")}
                </Button>
                <Button variant="secondary" onPress={handleShare} style={styles.actionBtn}>
                  {t("Talisman.share_luck", "Share luck")}
                </Button>
              </View>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    padding: spacing.md,
  },
  sheet: {
    maxHeight: "85%",
    backgroundColor: "#0f0f1a",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.3)",
    overflow: "hidden",
  },
  closeBtn: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { color: colors.text, fontSize: 16 },
  scrollContent: { padding: spacing.lg, paddingTop: spacing.xl + spacing.md, gap: spacing.md },
  imageFrame: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
    backgroundColor: "#1a1a2e",
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  imageLoading: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.sm },
  loadingLabel: { fontSize: 11 },
  textBlock: { gap: spacing.sm, alignItems: "center" },
  title: { color: colors.accent, fontSize: 18, fontWeight: "700", fontStyle: "italic", textAlign: "center" },
  explanation: { color: "rgba(255,255,255,0.85)", fontSize: 14, lineHeight: 22, textAlign: "center" },
  actions: { gap: spacing.sm },
  downloadMenu: {
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  downloadMenuTitle: { color: colors.accent, fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  actionRow: { flexDirection: "row", gap: spacing.sm },
  actionBtn: { flex: 1 },
});
