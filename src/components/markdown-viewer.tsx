import React from "react";
import { StyleSheet, Text, TextStyle, View, ViewStyle } from "react-native";

import { colors, spacing } from "../theme";

// ─── Types ───────────────────────────────────────────────────────────────────

interface MarkdownViewerProps {
  content: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

type LineType = "h1" | "h2" | "h3" | "bullet" | "paragraph" | "empty";

interface ParsedLine {
  type: LineType;
  text: string;
}

/** Fix patterns like **'text'** that break bold rendering (matches web chat). */
export function cleanMarkdownContent(content: string): string {
  return content.replace(/\*\*\s*['"](.+?)['"]\s*\*\*/g, "**$1**");
}

// ─── Parser ───────────────────────────────────────────────────────────────────

function parseLine(line: string): ParsedLine {
  if (line.trim() === "") return { type: "empty", text: "" };
  if (line.startsWith("### ")) return { type: "h3", text: line.slice(4) };
  if (line.startsWith("## ")) return { type: "h2", text: line.slice(3) };
  if (line.startsWith("# ")) return { type: "h1", text: line.slice(2) };
  if (/^[-•*]\s/.test(line)) return { type: "bullet", text: line.replace(/^[-•*]\s/, "") };
  return { type: "paragraph", text: line };
}

// ─── Inline Markdown (bold / italic) ─────────────────────────────────────────

function InlineText({
  text,
  baseStyle,
}: {
  text: string;
  baseStyle?: TextStyle;
}) {
  // Split by **bold** and *italic* tokens
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    // Plain text before the match
    if (match.index > lastIndex) {
      parts.push(
        <Text key={key++} style={baseStyle}>
          {text.slice(lastIndex, match.index)}
        </Text>,
      );
    }

    if (match[2] !== undefined) {
      // **bold**
      parts.push(
        <Text key={key++} style={[baseStyle, styles.bold]}>
          {match[2]}
        </Text>,
      );
    } else if (match[3] !== undefined) {
      // *italic*
      parts.push(
        <Text key={key++} style={[baseStyle, styles.italic]}>
          {match[3]}
        </Text>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    parts.push(
      <Text key={key++} style={baseStyle}>
        {text.slice(lastIndex)}
      </Text>,
    );
  }

  // If nothing special was found, render a plain Text to avoid an empty fragment
  if (parts.length === 0) {
    return <Text style={baseStyle}>{text}</Text>;
  }

  return <>{parts}</>;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function MarkdownViewer({ content, style, textStyle }: MarkdownViewerProps) {
  const lines = cleanMarkdownContent(content).split("\n");
  const parsed = lines.map(parseLine);

  const paraStyle: TextStyle = StyleSheet.flatten([styles.paragraph, textStyle]);

  return (
    <View style={style}>
      {parsed.map((line, index) => {
        switch (line.type) {
          case "empty":
            return <View key={index} style={styles.emptyLine} />;

          case "h1":
            return (
              <Text key={index} style={styles.h1}>
                {line.text}
              </Text>
            );

          case "h2":
            return (
              <Text key={index} style={styles.h2}>
                {line.text}
              </Text>
            );

          case "h3":
            return (
              <Text key={index} style={styles.h3}>
                {line.text}
              </Text>
            );

          case "bullet":
            return (
              <View key={index} style={styles.bulletRow}>
                <Text style={[styles.bulletDot, textStyle]}>•</Text>
                <Text style={[paraStyle, styles.bulletText]}>
                  <InlineText text={line.text} baseStyle={paraStyle} />
                </Text>
              </View>
            );

          case "paragraph":
          default:
            return (
              <Text key={index} style={paraStyle}>
                <InlineText text={line.text} baseStyle={paraStyle} />
              </Text>
            );
        }
      })}
    </View>
  );
}

export default MarkdownViewer;

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  h1: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    letterSpacing: -0.2,
  },
  h2: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    letterSpacing: -0.1,
  },
  h3: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.accent,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: spacing.xs,
    paddingLeft: spacing.sm,
  },
  bulletDot: {
    color: colors.accent,
    fontSize: 15,
    lineHeight: 23,
    marginRight: spacing.sm,
  },
  bulletText: {
    flex: 1,
    marginBottom: 0,
  },
  bold: {
    fontWeight: "700",
  },
  italic: {
    fontStyle: "italic",
  },
  emptyLine: {
    height: spacing.sm,
  },
});
