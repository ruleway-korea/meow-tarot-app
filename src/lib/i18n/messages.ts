import type { SupportedLocale } from "./locales";

export type MessageTree = Record<string, unknown>;

export const messageCatalogs: Record<SupportedLocale, MessageTree> = {
  ko: require("../../i18n/messages/ko.json") as MessageTree,
  en: require("../../i18n/messages/en.json") as MessageTree,
  vi: require("../../i18n/messages/vi.json") as MessageTree,
};

export function getMessageValue(catalog: MessageTree, key: string): unknown {
  return key.split(".").reduce<unknown>((current, segment) => {
    if (current === undefined || current === null) {
      return undefined;
    }

    if (Array.isArray(current)) {
      const index = Number(segment);

      if (!Number.isInteger(index)) {
        return undefined;
      }

      return current[index];
    }

    if (typeof current !== "object") {
      return undefined;
    }

    return (current as MessageTree)[segment];
  }, catalog);
}
