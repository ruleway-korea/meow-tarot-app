import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";

import { CardDetailModal } from "../../components/card-detail-modal";
import { CopyMessageButton } from "../../components/copy-message-button";
import { CreditControl } from "../../components/credit-control";
import { MarkdownViewer } from "../../components/markdown-viewer";
import { Button } from "../../components/primitives/button";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { TalismanModal } from "../../components/talisman-modal";
import { useToast } from "../../components/toast";
import {
  SINGLE_CARD_COST,
  TALISMAN_GENERATION_COST,
  THREE_CARD_COST,
} from "../../constants/credit-costs";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { getMessageValue, messageCatalogs } from "../../lib/i18n/messages";
import { buildOrientationPayload } from "../../lib/reading/card-orientation";
import { resolveCreditIdentifier } from "../../lib/reading/identifier";
import { aiApi } from "../../services/ai-api";
import { authService } from "../../services/auth-service";
import { chatService } from "../../services/chat-service";
import { creditService } from "../../services/credit-service";
import tarotDataFull from "../../data/tarot-data-full.json";
import { useAuthStore } from "../../stores/auth-store";
import { useCredits } from "../../hooks/use-credits";
import { colors, radius, spacing, typography } from "../../theme";

import { getCardImageSource } from "./card-assets";

type ChatMessageType =
  | "text"
  | "cards"
  | "action"
  | "shuffle"
  | "talisman_suggestion"
  | "talisman_view"
  | "guest_save";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  type?: ChatMessageType;
  cards?: Array<{ name: string; image: string; isReversed?: boolean }>;
  cardCount?: number;
  interpretation?: string;
};

const MAJOR_CARDS = (tarotDataFull as Array<{ name_en: string; image_url: string; category: string }>)
  .filter((c) => c.category === "Major")
  .map((c) => ({ name: c.name_en, image: c.image_url }));

function shouldTriggerAction(text: string) {
  const cleanText = text.replace(/\*\*/g, "").toLowerCase();
  const cardKeywords = ["카드", "card", "bài", "tarot"];
  const actionKeywords = [
    "뽑", "선택", "열어", "보여줄", "결과", "준비", "확인", "보자", "볼까", "들여다",
    "pick", "choose", "select", "open", "reveal", "result", "draw", "ready",
    "chọn", "mở", "rút", "kết quả", "xem", "sẵn sàng",
  ];
  return cardKeywords.some((k) => cleanText.includes(k)) && actionKeywords.some((k) => cleanText.includes(k));
}

function pickRandomCards(count: number) {
  return [...MAJOR_CARDS]
    .sort(() => 0.5 - Math.random())
    .slice(0, count)
    .map((c) => ({ ...c, isReversed: Math.random() > 0.7 }));
}

export function CounselingChatScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const { showToast } = useToast();
  const user = useAuthStore((s) => s.user);
  const { credits, guestId, refreshCredits } = useCredits();

  const sessionId = useMemo(
    () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `session-${Date.now()}`),
    [],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: t("Chat.welcome", "안녕하세요! 미오예요."), type: "text" },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [pendingCardCount, setPendingCardCount] = useState(0);
  const [lastInterpretation, setLastInterpretation] = useState("");
  const [lastPickedCards, setLastPickedCards] = useState<Array<{ name: string; image: string; isReversed?: boolean }> | null>(null);
  const [isGeneratingTalisman, setIsGeneratingTalisman] = useState(false);
  const [cardModalIndex, setCardModalIndex] = useState<number | null>(null);
  const [talismanModalIndex, setTalismanModalIndex] = useState<number | null>(null);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const shufflingRef = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  const loadingMessages = useMemo(() => {
    const msgs = getMessageValue(messageCatalogs[locale], "Chat.loading_messages");
    return Array.isArray(msgs) ? (msgs as string[]) : [t("Common.loading", "Loading...")];
  }, [locale]);

  const talismanLoadingMessages = useMemo(
    () => [t("Talisman.loading_creating", "Creating talisman...")],
    [locale],
  );

  const dbIdentifier = useCallback(async () => {
    const userId = user && typeof user.id === "string" ? user.id : undefined;
    const gid = userId ? undefined : guestId || (await authService.getGuestId());
    return userId ? { user_id: userId } : { guest_id: gid! };
  }, [guestId, user]);

  const creditIdentifier = useCallback(async () => resolveCreditIdentifier(user), [user]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, isShuffling, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      setLoadingTextIndex(0);
      return;
    }

    const list = isGeneratingTalisman ? talismanLoadingMessages : loadingMessages;
    const interval = setInterval(() => {
      setLoadingTextIndex((prev) => (prev + 1) % list.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isLoading, isGeneratingTalisman, loadingMessages, talismanLoadingMessages]);

  const handleCopy = useCallback(() => {
    showToast(t("Toast.copy_success", "Copied!"), "success");
  }, [showToast]);

  const openCardModal = useCallback((messageIndex: number) => {
    setCardModalIndex(messageIndex);
  }, []);

  const getCardInterpretation = useCallback(
    (messageIndex: number) => {
      const msg = messages[messageIndex];
      if (msg?.interpretation) return msg.interpretation;
      const next = messages[messageIndex + 1];
      if (next?.role === "assistant" && next.type === "text") return next.content;
      return "";
    },
    [messages],
  );

  const cardModalData = useMemo(() => {
    if (cardModalIndex === null) return null;
    const msg = messages[cardModalIndex];
    if (!msg?.cards?.length) return null;
    return {
      cards: msg.cards,
      interpretation: getCardInterpretation(cardModalIndex),
    };
  }, [cardModalIndex, messages, getCardInterpretation]);

  const talismanModalData = useMemo(() => {
    if (talismanModalIndex === null) return null;
    const msg = messages[talismanModalIndex];
    if (msg?.type !== "talisman_view" || !msg.cards?.[0]) return null;
    return {
      imageUrl: msg.cards[0].image,
      title: msg.cards[0].name,
      explanation: msg.content,
    };
  }, [talismanModalIndex, messages]);

  const showStreamingLoading =
    isLoading &&
    !isGeneratingTalisman &&
    !(
      messages[messages.length - 1]?.role === "assistant" &&
      messages[messages.length - 1]?.type === "text" &&
      messages[messages.length - 1]?.content
    );

  const appendAssistantText = (fullText: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.role === "assistant" && last.type === "text") {
        const next = [...prev];
        next[next.length - 1] = { ...last, content: fullText };
        return next;
      }
      return [...prev, { role: "assistant", content: fullText, type: "text" }];
    });
  };

  const fetchStreamResponse = async (userMessage: string, currentMessages: ChatMessage[]) => {
    setIsLoading(true);
    try {
      const history = currentMessages
        .slice(0, -1)
        .filter((m) => m.content?.trim())
        .map((m) => ({ role: m.role === "assistant" ? ("ai" as const) : ("user" as const), content: m.content }));

      let fullText = "";

      if (aiApi.isConfigured()) {
        await aiApi.streamCounselingChat({ message: userMessage, history, locale }, (chunk) => {
          fullText += chunk.text;
          appendAssistantText(fullText);
        });
      } else {
        fullText = t("Chat.mock_reply", "마음을 조금 더 들려주시면 카드를 뽑아볼게요.");
        appendAssistantText(fullText);
      }

      if (shouldTriggerAction(fullText)) {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last?.role === "assistant" && last.type === "text") {
            next[next.length - 1] = { ...last, type: "action" };
          }
          return next;
        });
      }

      const id = await dbIdentifier();
      await chatService.saveMessage({ ...id, session_id: sessionId, role: "ai", content: fullText });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      appendAssistantText(t("Chat.error", `오류: ${msg}`));
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCardInterpretation = async (
    cards: Array<{ name: string; image: string; isReversed?: boolean }>,
    cardMsgIndex: number,
    dbMessageId?: string,
  ) => {
    setIsLoading(true);
    try {
      const historyContext = messages
        .filter((m) => m.type === "text" && m.role === "user")
        .map((m) => m.content)
        .join("\n");
      const userContext =
        historyContext ||
        (locale === "ko"
          ? "특별한 고민 없이 카드를 뽑았습니다."
          : locale === "vi"
            ? "Tôi đã rút bài mà không có lo lắng đặc biệt nào."
            : "I drew cards without any specific worries.");

      const cardSelection = {
        type: cards.length === 1 ? ("single" as const) : ("triple" as const),
        cards: cards.map((c) => ({
          key: c.image,
          name: c.name,
          ...buildOrientationPayload(!!c.isReversed),
        })),
      };

      let fullText = "";
      if (aiApi.isConfigured()) {
        await aiApi.streamCounselingResult({ userContext, cardSelection, locale }, (chunk) => {
          fullText += chunk.text;
          appendAssistantText(fullText);
        });
      } else {
        fullText = t("Reading.result_summary", "카드가 전하는 메시지를 확인해보세요.");
        appendAssistantText(fullText);
      }

      setLastInterpretation(fullText);
      const id = await dbIdentifier();
      await chatService.saveMessage({ ...id, session_id: sessionId, role: "ai", content: fullText });

      setMessages((prev) => {
        const next = [...prev];
        if (next[cardMsgIndex]?.type === "cards") {
          next[cardMsgIndex] = { ...next[cardMsgIndex], interpretation: fullText };
        }
        return next;
      });

      if (dbMessageId) {
        chatService.updateMessageInterpretation(dbMessageId, fullText).catch(() => undefined);
      }

      setTimeout(() => {
        setMessages((prev) => {
          if (prev[prev.length - 1]?.type === "talisman_suggestion") return prev;
          return [
            ...prev,
            {
              role: "assistant",
              content: t("Chat.talisman.suggestion", "부적을 만들어볼까요?"),
              type: "talisman_suggestion",
            },
          ];
        });
      }, 1000);

      if (!user) {
        setTimeout(() => {
          setMessages((prev) => {
            if (prev[prev.length - 1]?.type === "guest_save") return prev;
            return [
              ...prev,
              {
                role: "assistant",
                content: t("Chat.save.suggestion", "로그인하면 기록을 저장할 수 있어요."),
                type: "guest_save",
              },
            ];
          });
        }, 2500);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      appendAssistantText(t("Chat.error", `오류: ${msg}`));
    } finally {
      setIsLoading(false);
      setPendingCardCount(0);
    }
  };

  const handleStopShuffle = async () => {
    if (!shufflingRef.current) return;
    shufflingRef.current = false;
    setIsShuffling(false);
    setMessages((prev) => prev.filter((m) => m.type !== "shuffle"));

    const pickedCards = pickRandomCards(pendingCardCount);
    const cardMsg: ChatMessage = {
      role: "assistant",
      content: t("Chat.actions.reveal_desc", `${pendingCardCount}장의 카드를 공개합니다.`),
      type: "cards",
      cards: pickedCards,
      interpretation: "",
    };

    setLastPickedCards(pickedCards);

    let cardMsgIndex = 0;
    setMessages((prev) => {
      const next = [...prev, cardMsg];
      cardMsgIndex = next.length - 1;
      return next;
    });

    try {
      const id = await dbIdentifier();
      const saved = await chatService.saveMessage({
        ...id,
        session_id: sessionId,
        role: "ai",
        content: cardMsg.content,
        message_type: "cards",
        cards: pickedCards,
      });
      await fetchCardInterpretation(pickedCards, cardMsgIndex, saved?.id);
    } catch {
      await fetchCardInterpretation(pickedCards, cardMsgIndex);
    }
  };

  const handleStartShuffle = async (count: number) => {
    const cost = count === 1 ? SINGLE_CARD_COST : THREE_CARD_COST;
    const identifier = await creditIdentifier();
    const ok = await creditService.useCredits(identifier, cost, "chat");
    if (!ok) {
      showToast(t("Toast.credit_insufficient", "크레딧이 부족합니다."), "error");
      return;
    }
    await refreshCredits();

    setMessages((prev) => prev.filter((m) => m.type !== "action"));
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: t("Chat.actions.shuffle_desc", `${count}장 섞는 중...`),
        type: "shuffle",
        cardCount: count,
      },
    ]);
    shufflingRef.current = true;
    setIsShuffling(true);
    setPendingCardCount(count);
  };

  const handleGenerateTalisman = async () => {
    const identifier = await creditIdentifier();
    const ok = await creditService.useCredits(identifier, TALISMAN_GENERATION_COST, "talisman");
    if (!ok) {
      showToast(t("Toast.credit_insufficient", "크레딧이 부족합니다."), "error");
      return;
    }
    await refreshCredits();

    setMessages((prev) => prev.filter((m) => m.type !== "talisman_suggestion"));
    setIsLoading(true);
    setIsGeneratingTalisman(true);
    setMessages((prev) => [...prev, { role: "assistant", content: "", type: "text" }]);

    try {
      const userContext = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");
      let data = { imageUrl: "", title: "Talisman", explanation: "" };

      if (aiApi.isConfigured()) {
        data = await aiApi.generateTalisman({
          type: "counseling",
          userContext,
          interpretation: lastInterpretation || "상담 진행 중",
          locale,
          identifier,
        });
      } else {
        data = {
          imageUrl: "",
          title: t("Talisman.result_title", "나의 부적"),
          explanation: lastInterpretation,
        };
      }

      const talismanMsg: ChatMessage = {
        role: "assistant",
        content: data.explanation || t("Talisman.completion", "부적이 완성되었어요."),
        type: "talisman_view",
        cards: [{ name: data.title, image: data.imageUrl }],
      };

      setMessages((prev) => {
        const next = [...prev];
        if (next[next.length - 1]?.content === "") next.pop();
        return [...next, talismanMsg];
      });

      const id = await dbIdentifier();
      chatService
        .saveMessage({
          ...id,
          session_id: sessionId,
          role: "ai",
          content: talismanMsg.content,
          message_type: "talisman_view",
          cards: talismanMsg.cards,
        })
        .catch(() => undefined);
    } catch (error) {
      setMessages((prev) => {
        const next = [...prev];
        if (next[next.length - 1]?.content === "") next.pop();
        return next;
      });
      showToast(error instanceof Error ? error.message : t("Toast.talisman_fail", "부적 생성 실패"), "error");
    } finally {
      setIsLoading(false);
      setIsGeneratingTalisman(false);
    }
  };

  const handleAdRefill = async () => {
    try {
      const identifier = await creditIdentifier();
      await creditService.earnCreditsByAd(identifier);
      await refreshCredits();
      showToast(t("Toast.credit_refill_success", "크레딧이 충전되었어요."), "success");
    } catch {
      showToast(t("Toast.credit_refill_fail", "충전에 실패했어요."), "error");
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading || isShuffling) return;

    const userMsg: ChatMessage = { role: "user", content: text, type: "text" };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");

    try {
      const id = await dbIdentifier();
      await chatService.saveMessage({ ...id, session_id: sessionId, role: "user", content: text });
    } catch {
      /* ignore save errors */
    }

    await fetchStreamResponse(text, nextMessages);
  };

  const renderAiContent = (content: string, extras?: ReactNode) => (
    <>
      <MarkdownViewer content={content} textStyle={styles.messageText} />
      <CopyMessageButton text={content} onCopied={handleCopy} />
      {extras}
    </>
  );

  const renderMessage = (msg: ChatMessage, index: number) => {
    const isUser = msg.role === "user";
    const bubbleStyle = [styles.bubble, isUser ? styles.userBubble : styles.aiBubble];

    if (msg.type === "action") {
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={bubbleStyle}>
            {renderAiContent(msg.content)}
          </View>
          <View style={styles.actionRow}>
            <Button variant="secondary" onPress={() => handleStartShuffle(1)} style={styles.actionBtn}>
              {`${t("Chat.actions.draw_1", "1장 뽑기")} (${SINGLE_CARD_COST}🪙)`}
            </Button>
            <Button variant="secondary" onPress={() => handleStartShuffle(3)} style={styles.actionBtn}>
              {`${t("Chat.actions.draw_3", "3장 뽑기")} (${THREE_CARD_COST}🪙)`}
            </Button>
          </View>
          <CreditControl
            freeCredits={credits.free}
            paidCredits={credits.paid}
            onRecharge={() => router.push("/pricing")}
            onAdRefill={handleAdRefill}
            style={styles.creditRow}
          />
        </View>
      );
    }

    if (msg.type === "shuffle") {
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={[bubbleStyle, styles.shuffleBubble]}>
            <ActivityIndicator color={colors.accent} />
            <LocalizedText style={styles.messageText}>{msg.content}</LocalizedText>
            <Button onPress={handleStopShuffle} style={styles.stopBtn}>
              {t("Chat.actions.stop_shuffle", "카드 멈추기")}
            </Button>
          </View>
        </View>
      );
    }

    if (msg.type === "cards" && msg.cards) {
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={bubbleStyle}>
            {renderAiContent(
              msg.content,
              <View style={styles.cardsRow}>
                {msg.cards.map((card, cardIdx) => (
                  <Pressable
                    key={`${card.image}-${cardIdx}`}
                    style={styles.cardItem}
                    onPress={() => openCardModal(index)}
                  >
                    <Image
                      source={getCardImageSource(card.image)}
                      style={[styles.cardImage, card.isReversed && styles.cardReversed]}
                    />
                    <LocalizedText style={styles.cardName}>{card.name}</LocalizedText>
                  </Pressable>
                ))}
              </View>,
            )}
          </View>
          {msg.interpretation ? (
            <View style={bubbleStyle}>
              <MarkdownViewer content={msg.interpretation} textStyle={styles.messageText} />
              <CopyMessageButton text={msg.interpretation} onCopied={handleCopy} />
            </View>
          ) : null}
        </View>
      );
    }

    if (msg.type === "talisman_suggestion") {
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={bubbleStyle}>
            {renderAiContent(
              msg.content,
              <Button onPress={handleGenerateTalisman} style={styles.talismanBtn}>
                {`${t("Chat.talisman.generate", "부적 만들기")} (${TALISMAN_GENERATION_COST}🪙)`}
              </Button>,
            )}
          </View>
        </View>
      );
    }

    if (msg.type === "talisman_view" && msg.cards?.[0]) {
      const talisman = msg.cards[0];
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={bubbleStyle}>
            {talisman.image ? (
              <Pressable onPress={() => setTalismanModalIndex(index)}>
                <Image source={{ uri: talisman.image }} style={styles.talismanImage} />
                <LocalizedText muted style={styles.tapHint}>
                  {t("Talisman.click_to_enlarge", "Tap to enlarge")}
                </LocalizedText>
              </Pressable>
            ) : null}
            <LocalizedText style={styles.talismanTitle}>{talisman.name}</LocalizedText>
            <MarkdownViewer content={msg.content} textStyle={styles.messageText} />
            <CopyMessageButton text={msg.content} onCopied={handleCopy} />
            {talisman.image ? (
              <Button variant="secondary" onPress={() => setTalismanModalIndex(index)} style={styles.shareBtn}>
                {t("Talisman.save_image", "Save / Share")}
              </Button>
            ) : null}
          </View>
        </View>
      );
    }

    if (msg.type === "guest_save") {
      return (
        <View key={index} style={styles.messageBlock}>
          <View style={bubbleStyle}>
            {renderAiContent(
              msg.content,
              <Button variant="secondary" onPress={() => router.push("/auth/login?returnUrl=/my")}>
                {t("Common.login", "로그인")}
              </Button>,
            )}
          </View>
        </View>
      );
    }

    const isInterpretation = lastPickedCards && msg.content === lastInterpretation;
    const showShareButton = isInterpretation && !isLoading && msg.content.length > 0;

    return (
      <View key={index} style={[styles.messageBlock, isUser && styles.userBlock]}>
        <View style={bubbleStyle}>
          {isUser ? (
            <LocalizedText style={styles.messageText}>{msg.content}</LocalizedText>
          ) : (
            renderAiContent(
              msg.content,
              showShareButton ? (
                <Button
                  variant="secondary"
                  onPress={() => {
                    const cardIndex = messages.findIndex((m, i) => i < index && m.type === "cards" && m.cards);
                    if (cardIndex >= 0) openCardModal(cardIndex);
                  }}
                  style={styles.shareReadingBtn}
                >
                  {t("Chat.share_reading", "Share reading")}
                </Button>
              ) : undefined,
            )
          )}
        </View>
      </View>
    );
  };

  return (
    <Screen contentStyle={styles.screen}>
      <CreditControl
        freeCredits={credits.free}
        paidCredits={credits.paid}
        onRecharge={() => router.push("/pricing")}
        onAdRefill={handleAdRefill}
        style={styles.headerCredits}
      />

      <ScrollView ref={scrollRef} contentContainerStyle={styles.messages} showsVerticalScrollIndicator={false}>
        {messages.map(renderMessage)}
        {showStreamingLoading ? (
          <View style={styles.loadingRow}>
            <LocalizedText style={styles.loadingText}>
              {loadingMessages[loadingTextIndex]}
            </LocalizedText>
          </View>
        ) : null}
        {isGeneratingTalisman ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.accent} size="small" />
            <LocalizedText style={styles.loadingText}>
              {talismanLoadingMessages[loadingTextIndex]}
            </LocalizedText>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={t("Chat.placeholder", "고민을 들려주세요...")}
          placeholderTextColor={colors.mutedText}
          style={styles.input}
          multiline
          editable={!isLoading && !isShuffling}
        />
        <Button onPress={handleSend} disabled={!input.trim() || isLoading || isShuffling}>
          {t("Common.send", "전송")}
        </Button>
      </View>

      {cardModalData ? (
        <CardDetailModal
          visible={cardModalIndex !== null}
          onClose={() => setCardModalIndex(null)}
          cards={cardModalData.cards}
          interpretation={cardModalData.interpretation}
          onToast={showToast}
        />
      ) : null}

      {talismanModalData ? (
        <TalismanModal
          visible={talismanModalIndex !== null}
          onClose={() => setTalismanModalIndex(null)}
          imageUrl={talismanModalData.imageUrl}
          title={talismanModalData.title}
          explanation={talismanModalData.explanation}
          onToast={showToast}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, gap: spacing.sm, paddingTop: spacing.md },
  headerCredits: { marginBottom: spacing.xs },
  messages: { gap: spacing.md, paddingBottom: spacing.lg },
  messageBlock: { gap: spacing.sm },
  userBlock: { alignItems: "flex-end" },
  bubble: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    maxWidth: "92%",
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: { backgroundColor: colors.surfaceAlt, alignSelf: "flex-end" },
  aiBubble: { alignSelf: "flex-start" },
  shuffleBubble: { alignItems: "center", gap: spacing.sm },
  messageText: { color: colors.text, fontSize: 15, lineHeight: 22 },
  actionRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  actionBtn: { flexGrow: 1 },
  creditRow: { marginTop: spacing.xs },
  stopBtn: { alignSelf: "stretch" },
  cardsLabel: { fontSize: 13 },
  cardsRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  cardItem: { width: "30%", gap: spacing.xs },
  cardImage: { width: "100%", aspectRatio: 0.68, borderRadius: radius.md },
  cardReversed: { transform: [{ rotate: "180deg" }] },
  cardName: { fontSize: 11, textAlign: "center" },
  talismanBtn: { marginTop: spacing.sm },
  talismanImage: { width: "100%", aspectRatio: 1, borderRadius: radius.md, marginBottom: spacing.sm },
  talismanTitle: { fontSize: 16, fontWeight: "700", color: colors.accent, marginBottom: spacing.xs },
  shareBtn: { marginTop: spacing.sm },
  shareReadingBtn: { marginTop: spacing.sm },
  tapHint: { fontSize: 11, textAlign: "center", marginTop: spacing.xs },
  loadingRow: { padding: spacing.sm, alignItems: "flex-start", flexDirection: "row", gap: spacing.sm },
  loadingText: { color: colors.accent, fontSize: 14 },
  inputRow: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-end", paddingTop: spacing.xs },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontFamily: typography.fontFamily.default,
    backgroundColor: colors.surface,
  },
});

export default CounselingChatScreen;
