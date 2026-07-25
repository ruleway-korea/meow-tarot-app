import { ActivityIndicator, Image, Pressable, StyleSheet, View } from "react-native";

import { MarkdownViewer } from "./markdown-viewer";
import { LocalizedText } from "./primitives/localized-text";
import { getCurrentLocale, t } from "../lib/i18n/runtime";
import { getMessageValue, messageCatalogs } from "../lib/i18n/messages";
import type { MonthStatus } from "../types/reading";
import { colors, radius, spacing } from "../theme";
import type { YearMonthReading } from "../stores/yearly-reading-store";

import { getCardImageSource } from "../features/reading/card-assets";

export type FortuneMonthData = {
  id: string;
  month: number;
  year: number;
  status: MonthStatus;
};

type Props = {
  months: FortuneMonthData[];
  readings: Record<string, YearMonthReading>;
  onAction?: (monthId: string) => void;
  isInteractive?: boolean;
};

function getCardName(card: YearMonthReading["card"], locale: string) {
  if (!card) return "";
  if (locale === "ko") return card.name_kr;
  if (locale === "vi") return card.name_vn;
  return card.name_en;
}

export function FortuneTimelineView({ months, readings, onAction, isInteractive = true }: Props) {
  const locale = getCurrentLocale();
  const monthLabels = (getMessageValue(messageCatalogs[locale], "Reading.months") as string[] | undefined) ?? [];

  return (
    <View style={styles.container}>
      {months.map((monthData) => {
        const reading = readings[monthData.id];
        const status = reading?.status ?? monthData.status ?? "pending";
        const isPending = status === "pending";
        const isShuffling = status === "shuffling";
        const isDone = status === "revealed" || status === "interpreting" || status === "done";
        const monthLabel = monthLabels[monthData.month] ?? `${monthData.month + 1}`;

        return (
          <View key={monthData.id} style={styles.row}>
            <View style={styles.timelineCol}>
              <View style={[styles.node, !isPending && styles.nodeActive]} />
              <View style={styles.line} />
            </View>

            <View style={styles.contentCol}>
              <LocalizedText style={styles.monthTitle}>{monthLabel}</LocalizedText>
              <LocalizedText muted style={styles.yearLabel}>{monthData.year}</LocalizedText>

              <Pressable
                disabled={!isInteractive || !onAction}
                onPress={() => onAction?.(monthData.id)}
                style={[styles.cardShell, isPending && styles.cardPending, isDone && styles.cardDone]}
              >
                {isPending ? (
                  <LocalizedText muted style={styles.tapHint}>{t("Yearly.tap_to_reveal", "탭하여 운세 보기")}</LocalizedText>
                ) : null}

                {isShuffling ? (
                  <View style={styles.centered}>
                    <ActivityIndicator color={colors.accent} />
                    <LocalizedText style={styles.shufflingText}>{t("Reading.shuffling", "카드를 섞는 중...")}</LocalizedText>
                    <LocalizedText muted style={styles.tapHint}>{t("Yearly.tap_to_stop", "탭하여 멈추기")}</LocalizedText>
                  </View>
                ) : null}

                {isDone && reading?.card ? (
                  <View style={styles.revealedBlock}>
                    <Image
                      source={getCardImageSource(reading.card.image_url)}
                      style={[styles.cardImage, reading.isReversed && styles.cardReversed]}
                    />
                    <LocalizedText style={styles.cardName}>{getCardName(reading.card, locale)}</LocalizedText>
                    {status === "interpreting" ? (
                      <ActivityIndicator color={colors.accent} style={styles.interpreting} />
                    ) : null}
                    {reading.interpretation ? (
                      <MarkdownViewer content={reading.interpretation} style={styles.interpretation} />
                    ) : null}
                  </View>
                ) : null}
              </Pressable>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg, paddingBottom: spacing["3xl"] },
  row: { flexDirection: "row", gap: spacing.md },
  timelineCol: { width: 24, alignItems: "center" },
  node: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "rgba(212,175,55,0.5)",
    backgroundColor: colors.background,
    marginTop: 8,
  },
  nodeActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  line: { flex: 1, width: 2, backgroundColor: "rgba(212,175,55,0.25)", marginTop: 4 },
  contentCol: { flex: 1, gap: spacing.xs },
  monthTitle: { fontSize: 18, fontWeight: "800", color: colors.accent, textTransform: "uppercase" },
  yearLabel: { fontSize: 10, letterSpacing: 2, marginBottom: spacing.xs },
  cardShell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.md,
    minHeight: 120,
  },
  cardPending: { backgroundColor: "rgba(255,255,255,0.05)", minHeight: 100 },
  cardDone: { borderColor: "rgba(212,175,55,0.35)", minHeight: 280 },
  tapHint: { textAlign: "center", fontSize: 12 },
  centered: { alignItems: "center", gap: spacing.sm, paddingVertical: spacing.lg },
  shufflingText: { color: colors.accent },
  revealedBlock: { gap: spacing.sm },
  cardImage: { width: "100%", aspectRatio: 0.68, borderRadius: radius.md, maxHeight: 220, alignSelf: "center" },
  cardReversed: { transform: [{ rotate: "180deg" }] },
  cardName: { fontSize: 16, fontWeight: "700", textAlign: "center", color: colors.text },
  interpreting: { marginVertical: spacing.sm },
  interpretation: { marginTop: spacing.xs },
});

export default FortuneTimelineView;
