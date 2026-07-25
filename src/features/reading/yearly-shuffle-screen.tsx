import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Button } from "../../components/primitives/button";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { YEARLY_READING_COST } from "../../constants/credit-costs";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { useYearlyReadingStore } from "../../stores/yearly-reading-store";
import { colors, spacing } from "../../theme";

function getNext12MonthIds() {
  const ids: string[] = [];
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  for (let i = 0; i < 12; i++) {
    if (month > 11) {
      month = 0;
      year++;
    }
    ids.push(`${year}-${String(month + 1).padStart(2, "0")}`);
    month++;
  }
  return ids;
}

export function YearlyShuffleScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const monthIds = useMemo(() => getNext12MonthIds(), []);
  const [isShuffling, setIsShuffling] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const { initialize, startYearlyReading, revealYearlyReading } = useYearlyReadingStore();

  useEffect(() => {
    void initialize();
  }, [initialize]);

  const handleStopShuffle = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setIsShuffling(false);

    const started = await startYearlyReading(monthIds, locale);
    if (!started.success) {
      router.back();
      return;
    }

    await revealYearlyReading(monthIds, locale);
    router.replace({ pathname: "/reading/yearly-select" as never, params: { auto: "true" } });
  };

  return (
    <Screen contentStyle={styles.screen}>
      <LocalizedText style={styles.title}>{t("Reading.shuffling", "카드를 섞는 중...")}</LocalizedText>
      <LocalizedText muted style={styles.desc}>
        {t("Reading.yearly_shuffle_desc", `12개월 운세 · ${YEARLY_READING_COST}🪙`)}
      </LocalizedText>

      <View style={styles.animationBox}>
        {isShuffling ? <ActivityIndicator size="large" color={colors.accent} /> : null}
        <LocalizedText style={styles.emoji}>🔮</LocalizedText>
      </View>

      <Button onPress={handleStopShuffle} disabled={isProcessing}>
        {t("Chat.actions.stop_shuffle", "카드 멈추기")}
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: spacing["3xl"], gap: spacing.xl, alignItems: "center" },
  title: { fontSize: 22, fontWeight: "800", color: colors.accent, textTransform: "uppercase" },
  desc: { textAlign: "center" },
  animationBox: { alignItems: "center", justifyContent: "center", minHeight: 200, gap: spacing.lg },
  emoji: { fontSize: 64 },
});

export default YearlyShuffleScreen;
