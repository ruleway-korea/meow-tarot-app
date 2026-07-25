import { useEffect, useMemo } from "react";
import { FlatList, ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale } from "../../lib/i18n/runtime";
import { useAuthStore } from "../../stores/auth-store";
import { useHistoryStore } from "../../stores/history-store";
import { colors, spacing, typography } from "../../theme";

const copy = {
  en: {
    title: "Your Journey",
    subtitle: "Saved tarot conversations, yearly forecasts, and talismans.",
    open: "Open Session",
    empty: "No saved history yet.",
    loading: "Loading history...",
    signIn: "Sign in to view saved history.",
  },
  ko: {
    title: "나의 여정",
    subtitle: "저장된 타로 상담, 연간 운세, 부적 기록을 모아볼 수 있어요.",
    open: "기록 열기",
    empty: "아직 저장된 기록이 없어요.",
    loading: "기록을 불러오고 있어요.",
    signIn: "로그인하면 저장된 기록을 확인할 수 있어요.",
  },
  vi: {
    title: "Hanh trinh cua ban",
    subtitle: "Luu tru cac buoi trai bai, du bao nam va bua ho menh.",
    open: "Mo ban ghi",
    empty: "Chua co lich su da luu.",
    loading: "Dang tai lich su...",
    signIn: "Dang nhap de xem lich su da luu.",
  },
} as const;

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : locale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function getUserId(user: Record<string, unknown> | null): string {
  return user && typeof user.id === "string" ? user.id : "";
}

export function HistoryScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const user = useAuthStore((state) => state.user);
  const isSignedIn = useAuthStore((state) => state.isSignedIn);
  const items = useHistoryStore((state) => state.items);
  const isLoading = useHistoryStore((state) => state.isLoading);
  const error = useHistoryStore((state) => state.error);
  const loadHistory = useHistoryStore((state) => state.loadHistory);
  const selectHistoryItem = useHistoryStore((state) => state.selectHistoryItem);
  const hasMore = useHistoryStore((state) => state.hasMore);
  const loadMoreHistory = useHistoryStore((state) => state.loadMoreHistory);
  const screenCopy = useMemo(() => copy[locale] ?? copy.en, [locale]);

  useEffect(() => {
    const userId = getUserId(user);
    if (isSignedIn && userId) {
      void loadHistory({ userId });
    }
  }, [isSignedIn, loadHistory, user]);

  const renderItem = ({ item }: { item: typeof items[0] }) => (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        selectHistoryItem(item.id);
        router.push(`/history/${item.id}`);
      }}
    >
      <Card style={styles.itemCard} contentStyle={styles.itemContent}>
        <LocalizedText style={styles.itemIcon}>
          {item.type === "yearly" ? "📅" : item.type === "talisman" ? "🖌️" : "🔮"}
        </LocalizedText>
        <View style={styles.itemBody}>
          <View style={styles.itemHeader}>
            <LocalizedText muted style={styles.itemDate}>
              {formatDate(item.createdAt, locale)}
            </LocalizedText>
            <LocalizedText style={styles.itemType}>{item.type}</LocalizedText>
          </View>
          <Heading level={3} style={styles.itemTitle}>
            {item.title}
          </Heading>
          <LocalizedText muted numberOfLines={1}>{item.subtitle}</LocalizedText>
        </View>
        <LocalizedText style={styles.itemArrow}>→</LocalizedText>
      </Card>
    </Pressable>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Badge tone="accent">{screenCopy.title}</Badge>
      <Heading level={1}>{screenCopy.title}</Heading>
      <LocalizedText muted>{screenCopy.subtitle}</LocalizedText>
    </View>
  );

  const renderFooter = () => {
    if (isLoading && items.length > 0) {
      return <ActivityIndicator color={colors.accent} style={styles.loader} />;
    }
    return null;
  };

  const renderEmpty = () => {
    if (isLoading) {
      return (
        <Card>
          <LocalizedText>{screenCopy.loading}</LocalizedText>
        </Card>
      );
    }
    if (error) {
      return (
        <Card>
          <LocalizedText>{error}</LocalizedText>
        </Card>
      );
    }
    return (
      <Card>
        <LocalizedText>{screenCopy.empty}</LocalizedText>
      </Card>
    );
  };

  return (
    <Screen scrollable={false} contentStyle={styles.screen}>
      {!isSignedIn ? (
        <View style={styles.list}>
          {renderHeader()}
          <Card>
            <LocalizedText>{screenCopy.signIn}</LocalizedText>
          </Card>
        </View>
      ) : (
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContainer}
          onEndReached={() => {
            if (hasMore && !isLoading) {
              void loadMoreHistory();
            }
          }}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing["2xl"],
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  listContainer: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
    paddingTop: spacing.md,
  },
  loader: {
    marginVertical: spacing.md,
  },
  itemCard: {
    backgroundColor: colors.surfaceAlt,
  },
  itemContent: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.lg,
  },
  itemIcon: {
    fontSize: 30,
    lineHeight: 36,
  },
  itemBody: {
    flex: 1,
    gap: spacing.xs,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  itemDate: {
    fontFamily: typography.monoFontFamily.default,
  },
  itemTitle: {
    fontSize: 18,
    lineHeight: 24,
  },
  itemType: {
    color: colors.accent,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  itemArrow: {
    color: "#c5a6ff",
    fontSize: 20,
    lineHeight: 24,
  },
});

export default HistoryScreen;
