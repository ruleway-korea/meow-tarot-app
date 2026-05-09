import { useMemo, useState } from "react";
import { Image, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useRouter } from "expo-router";

import { Badge } from "../../components/primitives/badge";
import { Button } from "../../components/primitives/button";
import { Card } from "../../components/primitives/card";
import { Heading } from "../../components/primitives/heading";
import { LocalizedText } from "../../components/primitives/localized-text";
import { Screen } from "../../components/primitives/screen";
import { t } from "../../lib/i18n/runtime";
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
  buildResultSummary,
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
  const themeId = useReadingStore((state) => state.themeId);
  const spread = useReadingStore((state) => state.spread);
  const question = useReadingStore((state) => state.question);
  const selectedCardIds = useReadingStore((state) => state.selectedCardIds);
  const chatMessages = useReadingStore((state) => state.chatMessages);
  const setChatMessages = useReadingStore((state) => state.setChatMessages);
  const setReadingMode = useReadingStore((state) => state.setReadingMode);
  const setResultSummary = useReadingStore((state) => state.setResultSummary);

  const selectedCards = useMemo(
    () => resolveSelectedCards(selectedCardIds, themeId, question, spread),
    [question, selectedCardIds, spread, themeId],
  );

  const messages = chatMessages.length > 0 ? chatMessages : buildConversation(themeId, question, spread, selectedCards);
  const [input, setInput] = useState("");

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    const userMessage = {
      id: `user-${messages.length}`,
      role: "user" as const,
      content: trimmed,
    };
    const assistantMessage = {
      id: `assistant-${messages.length + 1}`,
      role: "assistant" as const,
      content: buildFollowUpReply(themeId, question, spread, selectedCards, trimmed),
    };

    setChatMessages([...messages, userMessage, assistantMessage]);
    setInput("");
  };

  const handleRevealResult = () => {
    const summary = buildResultSummary(themeId, question, selectedCards, spread);
    setResultSummary(summary);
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
          />
          <Button variant="secondary" onPress={handleSend} style={styles.sendButton}>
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
