import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { AppFooter } from "../../components/app-footer";
import { CreditControl } from "../../components/credit-control";
import { useToast } from "../../components/toast";
import { Button } from "../../components/primitives/button";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { authService } from "../../services/auth-service";
import { creditService, type UserCredits } from "../../services/credit-service";
import { historyService } from "../../services/history-service";
import { talismanService, type Talisman } from "../../services/talisman-service";
import { useAuthStore } from "../../stores/auth-store";
import { colors, radius, spacing } from "../../theme";
import { getCardImageSource } from "../reading/card-assets";
import type { UnifiedHistoryItem } from "../../types/history";

// ─── Types ────────────────────────────────────────────────────────────────────

type ActiveTab = "history" | "talisman" | "credit";

type CreditFilter = "all" | "Charge" | "Use";

interface CoinTransaction {
  id: string;
  type: "Charge" | "Use";
  amount: number;
  description: string;
  created_at: string;
  user_id?: string | null;
  guest_id?: string | null;
}

type CardData = {
  card_image?: string;
  image?: string;
  image_url?: string;
  name?: string;
};

type HistoryItemData = {
  cards?: CardData[];
};

// ─── Legal Copy ───────────────────────────────────────────────────────────────

const legalCopy = {
  ko: { terms: '이용약관', privacy: '개인정보처리방침' },
  en: { terms: 'Terms of Service', privacy: 'Privacy Policy' },
  vi: { terms: 'Điều khoản', privacy: 'Quyền riêng tư' },
} as const;

// ─── Copy ─────────────────────────────────────────────────────────────────────

const copy = {
  ko: {
    title: "마이",
    guest: "게스트 방문자",
    memberSub: "신비로운 운명의 탐구자",
    loginPrompt: "로그인이 필요합니다냥",
    guestSub: "비회원은 기록이 저장되지 않아요",
    logout: "로그아웃",
    tabHistory: "여정 기록",
    tabTalisman: "나의 부적",
    tabCredit: "크레딧 내역",
    // History
    historyEmpty: "아직 기록이 없어요",
    historyEmptySub: "타로 리딩을 시작해보세요!",
    historyStart: "리딩 시작하기",
    historyMore: "더 보기",
    searchPlaceholder: "기록 검색...",
    themeAll: "전체",
    typeChat: "채팅",
    typeReading: "리딩",
    typeTalisman: "부적",
    // Talisman
    talismanEmpty: "아직 부적이 없어요",
    talismanEmptySub: "나만의 타로 부적을 만들어보세요",
    talismanGo: "부적 만들러 가기",
    // Credit
    creditEmpty: "거래 내역이 없어요",
    filterAll: "전체",
    filterCharge: "충전",
    filterUse: "사용",
    // Overlay
    lockTitle: "로그인이 필요해요!",
    lockDesc: "지난 상담 기록과 부적을 확인하려면 로그인이 필요합니다냥.",
    loginBtn: "로그인 하러가기 🐾",
    // Lucky Banner
    luckyBanner: "✨ 오늘의 고양이 행운 부적 빚기 🐱",
    luckyBannerSub: "오늘 하루 나를 지켜줄 부적을 빚어보세요냥",
  },
  en: {
    title: "My",
    guest: "Guest Visitor",
    memberSub: "Mystic seeker of fate",
    loginPrompt: "Login required",
    guestSub: "Records are not saved for guests",
    logout: "Log out",
    tabHistory: "Journey Log",
    tabTalisman: "My Talisman",
    tabCredit: "Credit History",
    historyEmpty: "No records yet",
    historyEmptySub: "Start a tarot reading!",
    historyStart: "Start Reading",
    historyMore: "Load more",
    searchPlaceholder: "Search records...",
    themeAll: "All",
    typeChat: "Chat",
    typeReading: "Reading",
    typeTalisman: "Talisman",
    talismanEmpty: "No talismans yet",
    talismanEmptySub: "Create your own tarot talisman",
    talismanGo: "Create Talisman",
    creditEmpty: "No transactions yet",
    filterAll: "All",
    filterCharge: "Charge",
    filterUse: "Used",
    lockTitle: "Login Required!",
    lockDesc: "Please login to view your past readings and talismans.",
    loginBtn: "Login Here 🐾",
    luckyBanner: "✨ Craft Daily Lucky Meow Charm 🐱",
    luckyBannerSub: "Craft a charm to protect you today",
  },
  vi: {
    title: "Tài khoản",
    guest: "Khách thăm",
    memberSub: "Người khám phá huyền bí",
    loginPrompt: "Yêu cầu đăng nhập",
    guestSub: "Hồ sơ của khách không được lưu lại",
    logout: "Đăng xuất",
    tabHistory: "Hành trình",
    tabTalisman: "Bùa của tôi",
    tabCredit: "Lịch sử tín dụng",
    historyEmpty: "Chưa có hồ sơ",
    historyEmptySub: "Bắt đầu bói bài tarot!",
    historyStart: "Bắt đầu",
    historyMore: "Xem thêm",
    searchPlaceholder: "Tìm kiếm...",
    themeAll: "Tất cả",
    typeChat: "Trò chuyện",
    typeReading: "Đọc bài",
    typeTalisman: "Bùa",
    talismanEmpty: "Chưa có bùa",
    talismanEmptySub: "Tạo bùa tarot của riêng bạn",
    talismanGo: "Tạo bùa",
    creditEmpty: "Chưa có giao dịch",
    filterAll: "Tất cả",
    filterCharge: "Nạp",
    filterUse: "Đã dùng",
    lockTitle: "Yêu cầu đăng nhập!",
    lockDesc: "Vui lòng đăng nhập để xem lịch sử và bùa hộ mệnh.",
    loginBtn: "Đăng nhập ngay 🐾",
    luckyBanner: "✨ Nhận Bùa Cát May Mắn Hàng Ngày 🐱",
    luckyBannerSub: "Tạo bùa hộ mệnh bảo vệ bạn hôm nay",
  },
} as const;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr: string, locale: string): string {
  try {
    const date = new Date(dateStr);
    const localeMap: Record<string, string> = { ko: "ko-KR", en: "en-US", vi: "vi-VN" };
    return date.toLocaleDateString(localeMap[locale] ?? "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function getHistoryTypeLabel(
  type: string,
  c: (typeof copy)[keyof typeof copy],
): string {
  if (type === "chat") return c.typeChat;
  if (type === "talisman") return c.typeTalisman;
  return c.typeReading;
}

function getHistoryTypeColor(type: string): string {
  if (type === "chat") return "#d4a64a";
  if (type === "talisman") return "#72adff";
  return "#9a7bd8";
}

function getCardImages(item: UnifiedHistoryItem): CardData[] {
  const data = item.data as HistoryItemData | null;
  return (data?.cards ?? []).slice(0, 4);
}

function getCardImagePath(card: CardData): string | null {
  return card.card_image ?? card.image ?? card.image_url ?? null;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// Card thumbnails overlapping
function CardThumbnails({ cards }: { cards: CardData[] }) {
  if (cards.length === 0) return null;
  return (
    <View style={styles.cardThumbnails}>
      {cards.map((card, idx) => {
        const imgPath = getCardImagePath(card);
        return (
          <View
            key={idx}
            style={[
              styles.cardThumb,
              { marginLeft: idx === 0 ? 0 : -10, zIndex: cards.length - idx },
            ]}
          >
            {imgPath ? (
              <Image
                source={getCardImageSource(imgPath)}
                style={styles.cardThumbImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.cardThumbFallback}>
                <Text style={styles.cardThumbFallbackText}>🃏</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

// History item row
function HistoryRow({
  item,
  onPress,
  locale,
  c,
}: {
  item: UnifiedHistoryItem;
  onPress: () => void;
  locale: string;
  c: (typeof copy)[keyof typeof copy];
}) {
  const cards = getCardImages(item);
  const typeColor = getHistoryTypeColor(item.type);
  const typeLabel = getHistoryTypeLabel(item.type, c);

  return (
    <TouchableOpacity style={styles.historyRow} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.historyRowLeft}>
        <View style={[styles.typeBadge, { backgroundColor: `${typeColor}22`, borderColor: `${typeColor}55` }]}>
          <Text style={[styles.typeBadgeText, { color: typeColor }]}>{typeLabel}</Text>
        </View>
        <Text style={styles.historyTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.historySubtitle} numberOfLines={1}>{item.subtitle}</Text>
        <Text style={styles.historyDate}>{formatDate(item.createdAt, locale)}</Text>
      </View>
      {cards.length > 0 && (
        <View style={styles.historyRowRight}>
          <CardThumbnails cards={cards} />
        </View>
      )}
    </TouchableOpacity>
  );
}

// Talisman detail modal
function TalismanModal({
  talisman,
  onClose,
}: {
  talisman: Talisman | null;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={talisman !== null}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
          {talisman && (
            <>
              <Image
                source={{ uri: talisman.image_url }}
                style={styles.talismanModalImage}
                resizeMode="contain"
              />
              <Text style={styles.talismanModalTitle}>{talisman.title}</Text>
              <ScrollView style={styles.talismanModalScroll}>
                <Text style={styles.talismanModalDesc}>{talisman.explanation}</Text>
              </ScrollView>
              <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose}>
                <Text style={styles.modalCloseBtnText}>닫기</Text>
              </TouchableOpacity>
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// Login overlay
function LoginOverlay({
  c,
  onLogin,
}: {
  c: (typeof copy)[keyof typeof copy];
  onLogin: () => void;
}) {
  return (
    <View style={styles.loginOverlay} pointerEvents="box-none">
      <View style={styles.loginOverlayInner}>
        <Text style={styles.lockEmoji}>🔒</Text>
        <Text style={styles.lockTitle}>{c.lockTitle}</Text>
        <Text style={styles.lockDesc}>{c.lockDesc}</Text>
        <TouchableOpacity onPress={onLogin} activeOpacity={0.85} style={styles.loginOverlayBtn}>
          <Text style={styles.loginOverlayBtnText}>{c.loginBtn}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Empty state
function EmptyState({ emoji, title, sub, btnLabel, onPress }: {
  emoji: string;
  title: string;
  sub: string;
  btnLabel?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>{emoji}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySub}>{sub}</Text>
      {btnLabel && onPress && (
        <Button variant="secondary" onPress={onPress}>{btnLabel}</Button>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export function MyScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const c = useMemo(() => copy[locale] ?? copy.en, [locale]);
  const { showToast } = useToast();

  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const isSignedIn = useAuthStore((state) => state.isSignedIn);

  const userId = typeof user?.id === "string" ? user.id : null;
  const email = typeof user?.email === "string" ? user.email : null;
  const displayName = email ? email.split("@")[0] : c.guest;

  const [guestId, setGuestId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("history");
  const [creditFilter, setCreditFilter] = useState<CreditFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTheme, setFilterTheme] = useState("All");

  // Credits
  const [credits, setCredits] = useState<UserCredits | null>(null);

  // History tab
  const [historyItems, setHistoryItems] = useState<UnifiedHistoryItem[]>([]);
  const [historyHasMore, setHistoryHasMore] = useState(false);
  const [historyPage, setHistoryPage] = useState(0);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Talisman tab
  const [talismans, setTalismans] = useState<Talisman[]>([]);
  const [isLoadingTalismans, setIsLoadingTalismans] = useState(false);
  const [selectedTalisman, setSelectedTalisman] = useState<Talisman | null>(null);

  // Credit tab
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  const fetchedTabs = useRef<Set<string>>(new Set());

  // ── Initialise guestId ──────────────────────────────────────────────────────
  useEffect(() => {
    authService.getGuestId().then(setGuestId).catch(() => {});
  }, []);

  const refreshCredits = useCallback(async () => {
    const id = userId ?? guestId;
    if (!id) return;
    const identifier = userId ? { userId } : { guestId: guestId! };
    try {
      const result = await creditService.getCredits(identifier);
      setCredits(result);
    } catch {
      // silent
    }
  }, [userId, guestId]);

  // ── Fetch credits ────────────────────────────────────────────────────────────
  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  const handleAdRefill = async () => {
    const id = userId ?? guestId;
    if (!id) return;
    const identifier = userId ? { userId } : { guestId: guestId! };

    try {
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
      showToast(t("Pricing.ad_success"), "success");
    } catch {
      showToast(t("Pricing.ad_fail"), "error");
    }
  };

  // ── Tab data fetching ────────────────────────────────────────────────────────
  const fetchHistory = useCallback(
    async (page: number) => {
      if (!userId) return;
      setIsLoadingHistory(true);
      try {
        const result = await historyService.getUnifiedHistory({
          userId,
          page,
          pageSize: 20,
        });
        setHistoryItems((prev) =>
          page === 0 ? result.history : [...prev, ...result.history],
        );
        setHistoryHasMore(result.hasMore);
        setHistoryPage(page);
      } catch {
        // silent
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [userId],
  );

  const fetchTalismans = useCallback(async () => {
    const identifier = userId
      ? { userId }
      : guestId
        ? { guestId }
        : null;
    if (!identifier) return;
    setIsLoadingTalismans(true);
    try {
      const result = await talismanService.getUserTalismans(identifier);
      setTalismans(result);
    } catch {
      // silent
    } finally {
      setIsLoadingTalismans(false);
    }
  }, [userId, guestId]);

  const fetchTransactions = useCallback(async () => {
    const identifier = userId
      ? { userId }
      : guestId
        ? { guestId }
        : null;
    if (!identifier) return;
    setIsLoadingTransactions(true);
    try {
      const result = await creditService.getUserTransactions({
        ...identifier,
        type: "all",
        page: 0,
        pageSize: 50,
      });
      setTransactions((result.transactions ?? []) as CoinTransaction[]);
    } catch {
      // silent
    } finally {
      setIsLoadingTransactions(false);
    }
  }, [userId, guestId]);

  // Fetch on tab switch (once per session)
  useEffect(() => {
    if (!fetchedTabs.current.has(activeTab)) {
      fetchedTabs.current.add(activeTab);
      if (activeTab === "history") fetchHistory(0);
      if (activeTab === "talisman") fetchTalismans();
      if (activeTab === "credit") fetchTransactions();
    }
  }, [activeTab, fetchHistory, fetchTalismans, fetchTransactions]);

  // Reset cache on auth change
  useEffect(() => {
    fetchedTabs.current.clear();
    setHistoryItems([]);
    setTalismans([]);
    setTransactions([]);
    setHistoryPage(0);
    setHistoryHasMore(false);
  }, [isSignedIn]);

  // ── Handlers ─────────────────────────────────────────────────────────────────
  const handleLogout = useCallback(async () => {
    try {
      await signOut();
    } catch {
      // silent
    }
  }, [signOut]);

  const handleHistoryItem = useCallback(
    (item: UnifiedHistoryItem) => {
      router.push(`/history/${item.id}` as never);
    },
    [router],
  );

  const handleLoadMoreHistory = useCallback(() => {
    if (!isLoadingHistory && historyHasMore) {
      fetchHistory(historyPage + 1);
    }
  }, [isLoadingHistory, historyHasMore, historyPage, fetchHistory]);

  const handleScroll = useCallback((event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 150;
    const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
    
    if (isCloseToBottom && activeTab === "history") {
      handleLoadMoreHistory();
    }
  }, [activeTab, handleLoadMoreHistory]);

  // ── Filtered transactions ────────────────────────────────────────────────────
  const filteredTransactions = useMemo(() => {
    if (creditFilter === "all") return transactions;
    return transactions.filter((t) => t.type === creditFilter);
  }, [transactions, creditFilter]);

  const filteredHistoryItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return historyItems.filter((item) => {
      const matchesSearch = !q || item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
      const matchesTheme =
        filterTheme === "All" ||
        item.subtitle.toLowerCase().includes(filterTheme.toLowerCase()) ||
        item.title.toLowerCase().includes(filterTheme.toLowerCase());
      return matchesSearch && matchesTheme;
    });
  }, [filterTheme, historyItems, searchQuery]);

  const themeFilters = ["All", "love", "work", "wealth", "health", "general"] as const;

  // ── Render helpers ────────────────────────────────────────────────────────────
  const tabs: { key: ActiveTab; label: string }[] = [
    { key: "history", label: c.tabHistory },
    { key: "talisman", label: c.tabTalisman },
    { key: "credit", label: c.tabCredit },
  ];

  return (
    <Screen
      contentStyle={styles.screen}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      {/* ── Profile Header ─────────────────────────────────────────────────── */}
      <View style={styles.profileHeader}>
        {/* Logout button (top-right) */}
        {isSignedIn && (
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <Text style={styles.logoutBtnText}>{c.logout}</Text>
          </TouchableOpacity>
        )}

        {/* Avatar */}
        <View style={styles.avatar}>
          <Text style={styles.avatarEmoji}>{isSignedIn ? "🧙‍♀️" : "🐱"}</Text>
        </View>

        {/* Name */}
        <Text style={styles.displayName}>{displayName}</Text>

        {/* Subtitle */}
        <Text style={styles.displaySubtitle}>
          {isSignedIn ? c.memberSub : c.loginPrompt}
        </Text>

        {/* Guest note */}
        {!isSignedIn && (
          <Text style={styles.guestNote}>
            {"guestSub" in c ? c.guestSub : ""}
          </Text>
        )}

        {/* Credits */}
        <CreditControl
          freeCredits={credits?.free_credits ?? 0}
          paidCredits={credits?.paid_credits ?? 0}
          onRecharge={() => router.push("/pricing" as never)}
          onAdRefill={handleAdRefill}
          style={styles.creditControl}
        />
      </View>

      {/* ── Lucky Banner ───────────────────────────────────────────────────── */}
      <TouchableOpacity
        style={styles.luckyBanner}
        onPress={() => router.push("/lucky" as never)}
        activeOpacity={0.8}
      >
        <View style={styles.luckyBannerContent}>
          <Text style={styles.luckyBannerTitle}>{c.luckyBanner}</Text>
          <Text style={styles.luckyBannerSub}>{c.luckyBannerSub}</Text>
        </View>
      </TouchableOpacity>

      {/* ── Tabs ──────────────────────────────────────────────────────────────── */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.75}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Tab Content ───────────────────────────────────────────────────────── */}
      <View style={styles.tabContent}>
        {/* History Tab */}
        {activeTab === "history" && (
          <View style={styles.tabPane}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={c.searchPlaceholder}
              placeholderTextColor={colors.mutedText}
              style={styles.searchInput}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.themeFilterRow}>
              {themeFilters.map((theme) => {
                const isActive = filterTheme === theme;
                return (
                  <TouchableOpacity
                    key={theme}
                    style={[styles.themeChip, isActive && styles.themeChipActive]}
                    onPress={() => setFilterTheme(theme)}
                  >
                    <Text style={[styles.themeChipText, isActive && styles.themeChipTextActive]}>
                      {theme === "All" ? c.themeAll : theme}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            {isLoadingHistory && historyItems.length === 0 ? (
              <ActivityIndicator color={colors.accent} style={styles.loader} />
            ) : filteredHistoryItems.length === 0 ? (
              <EmptyState
                emoji="📜"
                title={c.historyEmpty}
                sub={c.historyEmptySub}
                btnLabel={c.historyStart}
                onPress={() => router.push("/(tabs)/reading" as never)}
              />
            ) : (
              <>
                {filteredHistoryItems.map((item) => (
                  <HistoryRow
                    key={item.id}
                    item={item}
                    onPress={() => handleHistoryItem(item)}
                    locale={locale}
                    c={c}
                  />
                ))}
                {historyHasMore && (
                  <Button
                    variant="ghost"
                    onPress={handleLoadMoreHistory}
                    style={styles.loadMoreBtn}
                  >
                    {isLoadingHistory ? "..." : c.historyMore}
                  </Button>
                )}
              </>
            )}
            {!isSignedIn && (
              <LoginOverlay
                c={c}
                onLogin={() => router.push("/auth/login" as never)}
              />
            )}
          </View>
        )}

        {/* Talisman Tab */}
        {activeTab === "talisman" && (
          <View style={styles.tabPane}>
            {isLoadingTalismans ? (
              <ActivityIndicator color={colors.accent} style={styles.loader} />
            ) : talismans.length === 0 ? (
              <EmptyState
                emoji="🪬"
                title={c.talismanEmpty}
                sub={c.talismanEmptySub}
                btnLabel={c.talismanGo}
                onPress={() => router.push("/(tabs)/talisman" as never)}
              />
            ) : (
              <View style={styles.talismanGrid}>
                {talismans.map((t) => (
                  <TouchableOpacity
                    key={t.id}
                    style={styles.talismanCard}
                    onPress={() => setSelectedTalisman(t)}
                    activeOpacity={0.8}
                  >
                    <Image
                      source={{ uri: t.image_url }}
                      style={styles.talismanImage}
                      resizeMode="cover"
                    />
                    <Text style={styles.talismanTitle} numberOfLines={1}>
                      {t.title}
                    </Text>
                    {t.created_at && (
                      <Text style={styles.talismanDate}>
                        {formatDate(t.created_at, locale)}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {!isSignedIn && (
              <LoginOverlay
                c={c}
                onLogin={() => router.push("/auth/login" as never)}
              />
            )}
          </View>
        )}

        {/* Credit Tab */}
        {activeTab === "credit" && (
          <View style={styles.tabPane}>
            {/* Filter row */}
            <View style={styles.creditFilterRow}>
              {(["all", "Charge", "Use"] as CreditFilter[]).map((f) => {
                const label =
                  f === "all" ? c.filterAll : f === "Charge" ? c.filterCharge : c.filterUse;
                const isActive = creditFilter === f;
                return (
                  <TouchableOpacity
                    key={f}
                    style={[styles.filterBtn, isActive && styles.filterBtnActive]}
                    onPress={() => setCreditFilter(f)}
                    activeOpacity={0.75}
                  >
                    <Text
                      style={[
                        styles.filterBtnText,
                        isActive && styles.filterBtnTextActive,
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isLoadingTransactions ? (
              <ActivityIndicator color={colors.accent} style={styles.loader} />
            ) : filteredTransactions.length === 0 ? (
              <EmptyState
                emoji="💰"
                title={c.creditEmpty}
                sub=""
              />
            ) : (
              filteredTransactions.map((tx) => (
                <View key={tx.id} style={styles.txRow}>
                  <View
                    style={[
                      styles.txTypeBadge,
                      tx.type === "Charge"
                        ? styles.txBadgeCharge
                        : styles.txBadgeUse,
                    ]}
                  >
                    <Text
                      style={[
                        styles.txTypeText,
                        tx.type === "Charge"
                          ? styles.txTextCharge
                          : styles.txTextUse,
                      ]}
                    >
                      {tx.type === "Charge" ? c.filterCharge : c.filterUse}
                    </Text>
                  </View>
                  <View style={styles.txMiddle}>
                    <Text style={styles.txDescription} numberOfLines={1}>
                      {tx.description}
                    </Text>
                    <Text style={styles.txDate}>
                      {formatDate(tx.created_at, locale)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.txAmount,
                      tx.amount > 0 ? styles.txAmountPos : styles.txAmountNeg,
                    ]}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} 🪙
                  </Text>
                </View>
              ))
            )}
            {!isSignedIn && (
              <LoginOverlay
                c={c}
                onLogin={() => router.push("/auth/login" as never)}
              />
            )}
          </View>
        )}
      </View>

      {/* Footer */}
      <AppFooter />

      {/* Talisman Detail Modal */}
      <TalismanModal
        talisman={selectedTalisman}
        onClose={() => setSelectedTalisman(null)}
      />
    </Screen>
  );
}

export default MyScreen;

// ─── Styles ───────────────────────────────────────────────────────────────────

const TALISMAN_COL_GAP = spacing.md;
const TALISMAN_COL_WIDTH = "47%";

const styles = StyleSheet.create({
  screen: {
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },

  // Lucky Banner
  luckyBanner: {
    backgroundColor: "rgba(212, 175, 55, 0.08)",
    borderColor: "rgba(212, 175, 55, 0.3)",
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginVertical: spacing.xs,
  },
  luckyBannerContent: {
    alignItems: "center",
    gap: 4,
  },
  luckyBannerTitle: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },
  luckyBannerSub: {
    color: colors.mutedText,
    fontSize: 11,
    textAlign: "center",
  },

  // Profile Header
  profileHeader: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    paddingBottom: spacing.xl,
    position: "relative",
  },
  logoutBtn: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  logoutBtnText: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "500",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(30,24,44,0.9)",
    borderWidth: 2,              // web: border-2
    borderColor: "#D4AF37",      // web: border-[--mystic-gold] = GOLD
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  avatarEmoji: {
    fontSize: 36,
  },
  displayName: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
  },
  displaySubtitle: {
    fontSize: 12,
    color: "#b0a0c8",
    textAlign: "center",
  },
  guestNote: {
    fontSize: 11,
    color: "#7c5fc4",
    textAlign: "center",
  },
  creditControl: {
    marginTop: spacing.sm,
    justifyContent: "center",
  },

  // Tab Bar
  tabBar: {
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: 4,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: "center",
    borderRadius: radius.md,
  },
  tabActive: {
    backgroundColor: "rgba(109,40,217,0.25)",
    shadowColor: "#7c3aed",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 12,            // web: text-xs = 12px
    fontWeight: "700",       // web: font-bold
    color: "#7c6d8a",
    textTransform: "uppercase",  // web: uppercase
    letterSpacing: 0.5,     // web: tracking-wider
  },
  tabTextActive: {
    color: colors.text,
  },

  // Tab Content wrapper
  tabContent: {
    minHeight: 200,
  },
  tabPane: {
    gap: spacing.sm,
    position: "relative",
    minHeight: 200,
  },

  // History Row
  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  historyRowLeft: {
    flex: 1,
    gap: 3,
  },
  historyRowRight: {
    alignItems: "flex-end",
  },
  typeBadge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: 2,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  historyTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  historySubtitle: {
    color: colors.mutedText,
    fontSize: 12,
  },
  historyDate: {
    color: "#7c6d8a",
    fontSize: 11,
    marginTop: 2,
  },

  // Card Thumbnails
  cardThumbnails: {
    flexDirection: "row",
    alignItems: "center",
  },
  cardThumb: {
    width: 35,
    height: 47,
    borderRadius: 4,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  cardThumbImage: {
    width: "100%",
    height: "100%",
  },
  cardThumbFallback: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(30,24,44,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },
  cardThumbFallbackText: {
    fontSize: 16,
  },

  // Load more
  loadMoreBtn: {
    marginTop: spacing.sm,
  },

  // Loader
  loader: {
    marginVertical: spacing["2xl"],
  },

  // Empty State
  emptyState: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing["3xl"],
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },
  emptySub: {
    color: colors.mutedText,
    fontSize: 13,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    backgroundColor: "rgba(255,255,255,0.04)",
    marginBottom: spacing.sm,
  },
  themeFilterRow: {
    gap: spacing.xs,
    paddingBottom: spacing.sm,
  },
  themeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  themeChipActive: {
    borderColor: colors.accent,
    backgroundColor: "rgba(212,175,55,0.12)",
  },
  themeChipText: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: "600",
  },
  themeChipTextActive: {
    color: colors.accent,
  },

  // Talisman Grid
  talismanGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: TALISMAN_COL_GAP,
  },
  talismanCard: {
    width: TALISMAN_COL_WIDTH,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
    gap: 4,
    paddingBottom: spacing.sm,
  },
  talismanImage: {
    width: "100%",
    aspectRatio: 1,
  },
  talismanTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: spacing.sm,
  },
  talismanDate: {
    color: colors.mutedText,
    fontSize: 10,
    paddingHorizontal: spacing.sm,
  },

  // Credit/Transaction Rows
  creditFilterRow: {
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  filterBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "transparent",
  },
  filterBtnActive: {
    backgroundColor: "#3a2655",
    borderColor: "rgba(122,60,210,0.5)",
  },
  filterBtnText: {
    color: "#7c6d8a",
    fontSize: 12,
    fontWeight: "600",
  },
  filterBtnTextActive: {
    color: colors.text,
  },
  txRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  txTypeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  txBadgeCharge: {
    backgroundColor: "rgba(100,210,164,0.12)",
    borderColor: `${colors.success}44`,
  },
  txBadgeUse: {
    backgroundColor: "rgba(255,107,107,0.12)",
    borderColor: `${colors.danger}44`,
  },
  txTypeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  txTextCharge: {
    color: colors.success,
  },
  txTextUse: {
    color: colors.danger,
  },
  txMiddle: {
    flex: 1,
    gap: 2,
  },
  txDescription: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "500",
  },
  txDate: {
    color: "#7c6d8a",
    fontSize: 11,
  },
  txAmount: {
    fontSize: 13,
    fontWeight: "700",
  },
  txAmountPos: {
    color: colors.success,
  },
  txAmountNeg: {
    color: colors.danger,
  },

  // Login Overlay
  loginOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5,4,10,0.88)",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    zIndex: 10,
  },
  loginOverlayInner: {
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  lockEmoji: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  lockTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  lockDesc: {
    color: colors.mutedText,
    fontSize: 13,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  loginOverlayBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  loginOverlayBtnText: {
    color: "#05040a",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  // Legal Links
  legalLinks: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 24,
    marginBottom: 8,
  },
  legalLink: {
    fontSize: 11,
    color: "rgba(173,165,191,0.5)",
    textDecorationLine: "underline",
  },
  legalDot: {
    fontSize: 11,
    color: "rgba(173,165,191,0.3)",
  },

  // Talisman Modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  modalContent: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0d0b14",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: "center",
  },
  talismanModalImage: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  talismanModalTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  talismanModalScroll: {
    maxHeight: 150,
    width: "100%",
  },
  talismanModalDesc: {
    color: colors.mutedText,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
  },
  modalCloseBtn: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalCloseBtnText: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: "600",
  },
});
