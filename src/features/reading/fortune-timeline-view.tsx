import { useState } from "react";
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";

import { MarkdownViewer } from "../../components/markdown-viewer";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { MONTHLY_READING_COST } from "../../constants/credit-costs";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { getMessageValue, messageCatalogs } from "../../lib/i18n/messages";
import {
  downloadReadingCard,
  getDefaultReadingShareConfig,
  shareReadingCard,
} from "../../lib/reading/share";
import type { MonthData, MonthReading } from "../../types/reading";
import { colors, radius, spacing } from "../../theme";
import { getCardImageSource } from "./card-assets";
import { getLocalizedCardName } from "./reading-utils";
import tarotDataFull from "../../data/tarot-data-full.json";

type CardSource = (typeof tarotDataFull)[number] & { image_url: string };

function getMonthLabels() {
  const locale = getCurrentLocale();
  const months = getMessageValue(messageCatalogs[locale], "Reading.months");
  if (Array.isArray(months) && months.every((item) => typeof item === "string")) {
    return months as string[];
  }
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
}

function resolveCardSource(reading: MonthReading): CardSource | null {
  const imageUrl = reading.card?.imageUrl ?? reading.card?.image;
  if (!imageUrl) return null;
  return (tarotDataFull as CardSource[]).find((card) => card.image_url === imageUrl) ?? null;
}

type FortuneTimelineViewProps = {
  months: MonthData[];
  readings: Record<string, MonthReading>;
  onAction?: (monthId: string) => void;
  isInteractive?: boolean;
  onToast?: (message: string, type?: "success" | "error" | "info") => void;
};

export function FortuneTimelineView({
  months,
  readings,
  onAction,
  isInteractive = true,
  onToast,
}: FortuneTimelineViewProps) {
  const locale = getCurrentLocale();
  const monthLabels = getMonthLabels();
  const [activeMenuMonthId, setActiveMenuMonthId] = useState<string | null>(null);

  const toast = (message: string, type: "success" | "error" | "info" = "info") => {
    onToast?.(message, type);
  };
  return (
    <View style={styles.container}>
      <View style={styles.timelineLine} />

      {months.map((monthData) => {
        const reading = readings[monthData.id];
        const status = reading?.status ?? "pending";
        const isPending = status === "pending";
        const isShuffling = status === "shuffling";
        const isDone = status === "revealed" || status === "interpreting" || status === "done";
        const cardSource = reading ? resolveCardSource(reading) : null;
        const cardName = cardSource ? getLocalizedCardName(cardSource, locale) : reading?.card?.name ?? "";

        return (
          <View key={monthData.id} style={styles.monthRow}>
            <View style={[styles.timelineNode, !isPending && styles.timelineNodeActive]} />

            <View style={styles.monthHeader}>
              <Heading level={3} style={styles.monthTitle}>
                {monthLabels[monthData.month] ?? String(monthData.month + 1)}
              </Heading>
              <LocalizedText muted style={styles.monthYear}>
                {monthData.year}
              </LocalizedText>
            </View>

            <View style={[styles.cardArea, isPending ? styles.cardAreaPending : styles.cardAreaActive]}>
              {isPending && (
                <View style={styles.pendingContent}>
                  <View style={styles.pendingRow}>
                    <View style={styles.cardBack}>
                      <LocalizedText style={styles.cardBackEmoji}>🔮</LocalizedText>
                    </View>
                    <View style={styles.pendingCopy}>
                      <LocalizedText style={styles.guidanceText}>
                        {t("Yearly.guidance", "{month} guidance").replace(
                          "{month}",
                          monthLabels[monthData.month] ?? String(monthData.month + 1),
                        )}
                      </LocalizedText>
                      {isInteractive ? (
                        <LocalizedText muted style={styles.tapHint}>
                          {t("Yearly.tap_to_reveal", "Tap to reveal")}
                        </LocalizedText>
                      ) : null}
                    </View>
                  </View>
                  {isInteractive ? (
                    <Pressable style={styles.openButton} onPress={() => onAction?.(monthData.id)}>
                      <LocalizedText style={styles.openButtonText}>
                        {t("Yearly.open_card", "Open ({amount})").replace("{amount}", String(MONTHLY_READING_COST))}
                      </LocalizedText>
                    </Pressable>
                  ) : null}
                </View>
              )}

              {isShuffling && (
                <View style={styles.loadingContent}>
                  <ActivityIndicator color={colors.accent} />
                  <LocalizedText muted style={styles.loadingText}>
                    {t("Reading.shuffling", "Shuffling...")}
                  </LocalizedText>
                </View>
              )}

              {isDone && cardSource ? (
                <View style={styles.revealedContent}>
                  <Image
                    source={getCardImageSource(cardSource.image_url)}
                    style={[styles.cardImage, reading?.isReversed && styles.cardReversed]}
                  />
                  <LocalizedText style={styles.cardName}>{cardName}</LocalizedText>
                  <LocalizedText muted style={styles.cardOrientation}>
                    {reading?.isReversed ? t("Result.reversed_pos", "Reversed") : t("Result.upright_pos", "Upright")}
                  </LocalizedText>
                  {status === "interpreting" && !reading?.interpretation ? (
                    <View style={styles.interpretingRow}>
                      <ActivityIndicator color={colors.accent} size="small" />
                      <LocalizedText muted style={styles.interpretingText}>
                        {t("Yearly.consulting", "Consulting...")}
                      </LocalizedText>
                    </View>
                  ) : (
                    <>
                      <MarkdownViewer content={reading?.interpretation ?? ""} />
                      {reading?.interpretation && cardSource ? (
                        <View style={styles.actionRow}>
                          {activeMenuMonthId === monthData.id ? (
                            <View style={styles.downloadMenu}>
                              <LocalizedText style={styles.downloadMenuTitle}>
                                {t("Common.download_options", "Download options")}
                              </LocalizedText>
                              <Pressable
                                style={styles.downloadMenuItem}
                                onPress={() => {
                                  setActiveMenuMonthId(null);
                                  const header = `${monthLabels[monthData.month] ?? monthData.month + 1} ${monthData.year}`;
                                  toast(t("Talisman.preparing_card", "Preparing..."), "info");
                                  downloadReadingCard(
                                    {
                                      cards: [{
                                        name: cardName,
                                        image: cardSource.image_url,
                                        isReversed: reading.isReversed,
                                      }],
                                      interpretation: reading.interpretation ?? "",
                                      headerTitle: header,
                                      subTitle: cardName,
                                      statusLabel: reading.isReversed
                                        ? t("Result.reversed_pos", "Reversed")
                                        : t("Result.upright_pos", "Upright"),
                                      mode: "card",
                                      locale,
                                    },
                                    undefined,
                                    () => toast(t("Talisman.save_success", "Saved"), "success"),
                                    (err) => toast(err.message, "error"),
                                  );
                                }}
                              >
                                <LocalizedText style={styles.downloadMenuText}>
                                  🎴 {t("Common.mode_card", "Card only")}
                                </LocalizedText>
                              </Pressable>
                              <Pressable
                                style={styles.downloadMenuItem}
                                onPress={() => {
                                  setActiveMenuMonthId(null);
                                  const header = `${monthLabels[monthData.month] ?? monthData.month + 1} ${monthData.year}`;
                                  toast(t("Talisman.preparing_card", "Preparing..."), "info");
                                  downloadReadingCard(
                                    {
                                      cards: [{
                                        name: cardName,
                                        image: cardSource.image_url,
                                        isReversed: reading.isReversed,
                                      }],
                                      interpretation: reading.interpretation ?? "",
                                      headerTitle: header,
                                      subTitle: cardName,
                                      statusLabel: reading.isReversed
                                        ? t("Result.reversed_pos", "Reversed")
                                        : t("Result.upright_pos", "Upright"),
                                      mode: "full",
                                      locale,
                                    },
                                    undefined,
                                    () => toast(t("Talisman.save_success", "Saved"), "success"),
                                    (err) => toast(err.message, "error"),
                                  );
                                }}
                              >
                                <LocalizedText style={styles.downloadMenuText}>
                                  📜 {t("Common.mode_full", "Full reading")}
                                </LocalizedText>
                              </Pressable>
                            </View>
                          ) : null}
                          <Pressable
                            style={styles.actionButton}
                            onPress={() =>
                              setActiveMenuMonthId((current) =>
                                current === monthData.id ? null : monthData.id,
                              )
                            }
                          >
                            <LocalizedText style={styles.actionButtonText}>
                              {t("Talisman.save_image", "Save image")}
                            </LocalizedText>
                          </Pressable>
                          <Pressable
                            style={styles.actionButton}
                            onPress={() => {
                              const header = `${monthLabels[monthData.month] ?? monthData.month + 1} ${monthData.year}`;
                              const shareConfig = {
                                ...getDefaultReadingShareConfig(locale),
                                title: t("Talisman.share_title", "Meow Tarot"),
                                text: `${header} ${cardName}`,
                              };
                              shareReadingCard(
                                {
                                  cards: [{
                                    name: cardName,
                                    image: cardSource.image_url,
                                    isReversed: reading.isReversed,
                                  }],
                                  interpretation: reading.interpretation ?? "",
                                  headerTitle: header,
                                  statusLabel: reading.isReversed
                                    ? t("Result.reversed_pos", "Reversed")
                                    : t("Result.upright_pos", "Upright"),
                                  locale,
                                },
                                shareConfig,
                                () => toast(t("Talisman.preparing_share", "Preparing..."), "info"),
                                () => toast(t("Chat.share_success", "Shared"), "success"),
                                (err) => toast(err.message, "error"),
                              );
                            }}
                          >
                            <LocalizedText style={styles.actionButtonText}>
                              {t("Chat.share_reading", "Share")}
                            </LocalizedText>
                          </Pressable>
                        </View>
                      ) : null}
                    </>
                  )}                </View>
              ) : null}

              {isInteractive && isShuffling ? (
                <Pressable style={styles.stopOverlay} onPress={() => onAction?.(monthData.id)}>
                  <LocalizedText style={styles.stopText}>{t("Reading.touch_to_stop", "Touch to Stop")}</LocalizedText>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "relative",
    paddingBottom: spacing["3xl"],
  },
  timelineLine: {
    position: "absolute",
    left: 24,
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: "rgba(212,175,55,0.35)",
  },
  monthRow: {
    position: "relative",
    paddingLeft: 56,
    marginBottom: spacing.xl,
  },
  timelineNode: {
    position: "absolute",
    left: 24,
    top: 32,
    width: 14,
    height: 14,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: "rgba(212,175,55,0.6)",
    backgroundColor: colors.background,
    transform: [{ translateX: -7 }],
  },
  timelineNodeActive: {
    backgroundColor: colors.accent,
    borderColor: "#fff",
  },
  monthHeader: {
    marginBottom: spacing.sm,
  },
  monthTitle: {
    color: colors.accent,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  monthYear: {
    fontSize: 10,
    letterSpacing: 2,
  },
  cardArea: {
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 120,
  },
  cardAreaPending: {
    backgroundColor: "rgba(255,255,255,0.05)",
    borderColor: "rgba(255,255,255,0.1)",
  },
  cardAreaActive: {
    backgroundColor: "rgba(10,6,18,0.85)",
    borderColor: "rgba(212,175,55,0.4)",
    minHeight: 280,
  },
  pendingContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  pendingRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  cardBack: {
    width: 44,
    height: 66,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    backgroundColor: colors.backgroundElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBackEmoji: {
    fontSize: 22,
  },
  pendingCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  guidanceText: {
    fontSize: 14,
    fontWeight: "700",
  },
  tapHint: {
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  openButton: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(212,175,55,0.5)",
    backgroundColor: "rgba(212,175,55,0.15)",
  },
  openButtonText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "800",
  },
  loadingContent: {
    padding: spacing["2xl"],
    alignItems: "center",
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: 13,
  },
  revealedContent: {
    padding: spacing.lg,
    gap: spacing.sm,
    alignItems: "center",
  },
  cardImage: {
    width: 120,
    height: 176,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundElevated,
  },
  cardReversed: {
    transform: [{ rotate: "180deg" }],
  },
  cardName: {
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  cardOrientation: {
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  interpretingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  interpretingText: {
    fontSize: 12,
  },
  interpretation: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text,
    alignSelf: "stretch",
  },
  actionRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "center",
    paddingTop: spacing.md,
    marginTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
    position: "relative",
  },
  downloadMenu: {
    position: "absolute",
    bottom: "100%",
    left: 0,
    right: 0,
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
    borderColor: "rgba(255,255,255,0.1)",
  },
  actionButtonText: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.mutedText,
    textTransform: "uppercase",
    letterSpacing: 1,
  },  stopOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  stopText: {
    color: colors.accent,
    fontWeight: "800",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});

export default FortuneTimelineView;
