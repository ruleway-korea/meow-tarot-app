import { createApiClient, type ApiClient } from "../lib/api/client";
import { postStream } from "../lib/api/stream";
import { getAppEnv, isApiConfigured } from "../lib/env";

export type AiApiOptions = {
  client?: ApiClient;
};

export type CounselingChatRequest = {
  message: string;
  history?: Array<{ role: "user" | "ai"; content: string }>;
  locale: string;
};

export type CardOrientationPayload = {
  key: string;
  name: string;
  isReversed: boolean;
  orientation: "upright" | "reversed";
  /** @deprecated Prefer isReversed/orientation. Kept optional for older servers. */
  position?: string;
};

export type CounselingResultRequest = {
  userContext: string;
  cardSelection: {
    type: "single" | "triple";
    cards: CardOrientationPayload[];
  };
  locale: string;
};

export type FortuneRequest = {
  userContext: string;
  cardSelection: {
    type: "fortune";
    period: string;
    cards: CardOrientationPayload[];
  };
  locale: string;
};

export type TalismanGenerationRequest = {
  type: "standalone" | "counseling";
  seedText?: string;
  userContext?: string;
  interpretation?: string;
  locale: string;
  identifier: { userId?: string; guestId?: string };
};

export type TalismanGenerationResponse = {
  id?: string;
  imageUrl: string;
  title: string;
  explanation: string;
};

function createDefaultClient(): ApiClient {
  const env = getAppEnv();
  return createApiClient({
    baseUrl: env.apiBaseUrl,
    apiKey: env.appApiKey,
  });
}

export function createAiApi({ client = createDefaultClient() }: AiApiOptions = {}) {
  return {
    isConfigured: () => isApiConfigured(),

    streamCounselingChat(
      request: CounselingChatRequest,
      onChunk: (chunk: { text: string }) => void,
    ) {
      return postStream("/api/chat/counseling/chat", request, onChunk);
    },

    streamCounselingResult(
      request: CounselingResultRequest,
      onChunk: (chunk: { text: string }) => void,
    ) {
      return postStream("/api/chat/counseling/result", request, onChunk);
    },

    streamFortune(request: FortuneRequest, onChunk: (chunk: { text: string }) => void) {
      return postStream("/api/chat/fortune", request, onChunk);
    },

    async generateTalisman(request: TalismanGenerationRequest): Promise<TalismanGenerationResponse> {
      return client.post<TalismanGenerationResponse>("/api/chat/talisman", request);
    },
  };
}

export const aiApi = createAiApi();
