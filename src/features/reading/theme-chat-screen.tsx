import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { resolveChatIdentifier } from "../../lib/reading/identifier";
import { aiApi } from "../../services/ai-api";
import { chatService } from "../../services/chat-service";
import { useAuthStore } from "../../stores/auth-store";
import { useReadingStore } from "../../stores/reading-store";
import { colors, radius, spacing, typography } from "../../theme";

import { getCardImageSource } from "./card-assets";
import {
  getCardOrientationLabel,
  getChangeCardsLabel,
  getReadingDeckTitle,
  getSendLabel,
} from "./reading-copy";
import {
  buildConversation,
  buildFollowUpReply,
  getThemeIcon,
  getThemeLabel,
  resolveSelectedCards,
} from "./reading-utils";

function ChatBubble({
  role,
  content,
}: {
  role: "assistant" | "user";
  content: string;
}) {
  return (
    <View style={[styles.bubble, role === "user" ? styles.userBubble : styles.assistantBubble]}>
      <LocalizedText style={styles.bubbleText}>{content}</LocalizedText>
    </View>
  );
}

export function ReadingChatScreen() {
  const router = useRouter();
  const locale = getCurrentLocale();
  const user = useAuthStore((s) => s.user);
  const themeId = useReadingStore((state) => state.themeId);
  const spread = useReadingStore((state) => state.spread);
  const question = useReadingStore((state) => state.question);
  const selectedCardIds = useReadingStore((state) => state.selectedCardIds);
  const chatMessages = useReadingStore((state) => state.chatMessages);
  const sessionId = useReadingStore((state) => state.sessionId);
  const setChatMessages = useReadingStore((state) => state.setChatMessages);
  const setReadingMode = useReadingStore((state) => state.setReadingMode);
  const setResultSummary = useReadingStore((state) => state.setResultSummary);

  const selectedCards = useMemo(
    () => resolveSelectedCards(selectedCardIds, themeId, question, spread),
    [question, selectedCardIds, spread, themeId],
  );

  const messages = chatMessages.length > 0 ? chatMessages : buildConversation(themeId, question, spread, selectedCards);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const streamingIdRef = useRef<string | null>(null);

  const upsertAssistant = (text: string) => {
    const current = useReadingStore.getState().chatMessages.length > 0
      ? useReadingStore.getState().chatMessages
      : messages;
    const streamId = streamingIdRef.current;
    const last = current[current.length - 1];

    if (streamId && last?.role === "assistant" && last.id === streamId) {
      setChatMessages(current.map((m) => (m.id === streamId ? { ...m, content: text } : m)));
      return;
    }

    const newId = streamId ?? `assistant-stream-${Date.now()}`;
    streamingIdRef.current = newId;
    setChatMessages([...current, { id: newId, role: "assistant", content: text }]);
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { id: `user-${Date.now()}`, role: "user" as const, content: trimmed };
    const nextMessages = [...messages, userMessage];
    setChatMessages(nextMessages);
    setInput("");
    setIsLoading(true);
    streamingIdRef.current = null;

    try {
      const chatId = await resolveChatIdentifier(user);
      if (sessionId) {
        await chatService.saveMessage({
          ...chatId,
          session_id: sessionId,
          role: "user",
          content: trimmed,
        });
      }

      if (aiApi.isConfigured()) {
        const history = nextMessages
          .slice(0, -1)
          .filter((m) => m.content.trim())
          .map((m) => ({
            role: (m.role === "assistant" ? "ai" : "user") as "ai" | "user",
            content: m.content,
          }));

        let accumulated = "";
        await aiApi.streamCounselingChat({ message: trimmed, history, locale }, (chunk) => {
          accumulated += chunk.text;
          upsertAssistant(accumulated);
        });

        if (sessionId && accumulated) {
          await chatService.saveMessage({
            ...chatId,
            session_id: sessionId,
            role: "ai",
            content: accumulated,
          });
        }
      } else {
        const reply = buildFollowUpReply(themeId, question, spread, selectedCards, trimmed);
        setChatMessages([...nextMessages, { id: `assistant-${Date.now()}`, role: "assistant", content: reply }]);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : t("Chat.error", "Something went wrong.");
      upsertAssistant(msg);
    } finally {
      streamingIdRef.current = null;
      setIsLoading(false);
    }
  };

  const handleRevealResult = () => {
    setResultSummary("");
    setReadingMode("result");
    router.push("/reading/result");
  };

  const handleChangeSelection = () => {
    router.push("/reading/select");
  };

  return (
    <Screen contentStyle={styles.screen}>
      <View style={styles.headerBlock}>
        <Badge tone="accent" style={styles.badge}>
          {getThemeIcon(themeId)} {getThemeLabel(themeId)}
        </Badge>
        <Heading level={1} style={styles.title}>
          {t("Chat.interpreting")}
        </Heading>
        <LocalizedText muted style={styles.subtitle}>
          {question || t("Result.default_question")}
        </LocalizedText>
      </View>

      <Card style={styles.cardsCard} contentStyle={styles.cardsCardContent}>
        <LocalizedText muted style={styles.sectionLabel}>
          {getReadingDeckTitle(spread)}
        </LocalizedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardsRow}>
          {selectedCards.map((card) => (
            <View key={card.cardId} style={styles.cardThumb}>
              <Card style={styles.cardThumbCard} contentStyle={styles.cardThumbContent}>
                <Image source={getCardImageSource(card.imageUrl)} style={styles.cardImage} />
                <LocalizedText style={styles.cardThumbTitle}>{card.name}</LocalizedText>
                <LocalizedText muted style={styles.cardThumbSubtitle}>
                  {getCardOrientationLabel(card.isReversed)}
                </LocalizedText>
              </Card>
            </View>
          ))}
        </ScrollView>
      </Card>

      <Card style={styles.chatCard} contentStyle={styles.chatCardContent}>
        <LocalizedText muted style={styles.sectionLabel}>
          {t("Chat.welcome")}
        </LocalizedText>
        <ScrollView contentContainerStyle={styles.messages} style={styles.messagesScroll}>
          {messages.map((message) => (
            <ChatBubble key={message.id} role={message.role} content={message.content} />
          ))}
          {isLoading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.accent} size="small" />
            </View>
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            accessibilityLabel={t("Chat.welcome")}
            placeholder={t("ReadingMode.question_placeholder")}
            placeholderTextColor={colors.mutedText}
            value={input}
            onChangeText={setInput}
            style={styles.input}
            multiline
            editable={!isLoading}
          />
          <Button variant="secondary" onPress={handleSend} style={styles.sendButton} disabled={isLoading || !input.trim()}>
            {getSendLabel()}
          </Button>
        </View>
      </Card>

      <View style={styles.actionsRow}>
        <Button variant="ghost" onPress={handleChangeSelection} style={styles.secondaryAction}>
          {getChangeCardsLabel()}
        </Button>
        <Button onPress={handleRevealResult} style={styles.primaryAction}>
          {t("Result.default_title")}
        </Button>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
    paddingTop: spacing["2xl"],
  },
  headerBlock: {
    gap: spacing.sm,
  },
  badge: {
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
  },
  subtitle: {
    color: colors.mutedText,
  },
  cardsCard: {
    backgroundColor: colors.surfaceAlt,
  },
  cardsCardContent: {
    gap: spacing.sm,
  },
  sectionLabel: {
    textTransform: "uppercase",
    letterSpacing: 1.1,
    fontSize: 11,
    lineHeight: 14,
  },
  cardsRow: {
    gap: spacing.sm,
  },
  cardThumb: {
    width: 120,
  },
  cardThumbCard: {
    backgroundColor: colors.backgroundElevated,
  },
  cardThumbContent: {
    gap: spacing.xs,
  },
  cardImage: {
    width: "100%",
    aspectRatio: 0.68,
    borderRadius: radius.md,
    backgroundColor: colors.backgroundElevated,
  },
  cardThumbTitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardThumbSubtitle: {
    fontSize: 11,
    lineHeight: 14,
  },
  chatCard: {
    backgroundColor: colors.surfaceMuted,
  },
  chatCardContent: {
    gap: spacing.sm,
  },
  messagesScroll: {
    maxHeight: 280,
  },
  messages: {
    gap: spacing.sm,
  },
  loadingRow: {
    paddingVertical: spacing.sm,
    alignItems: "flex-start",
  },
  bubble: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    maxWidth: "92%",
  },
  assistantBubble: {
    alignSelf: "flex-start",
    backgroundColor: colors.backgroundElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.accentSoft,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 18,
  },
  inputRow: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 72,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: typography.fontFamily.default,
    textAlignVertical: "top",
  },
  sendButton: {
    alignSelf: "flex-start",
  },
  actionsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  secondaryAction: {
    flex: 1,
  },
  primaryAction: {
    flex: 1,
  },
});

export default ReadingChatScreen;
