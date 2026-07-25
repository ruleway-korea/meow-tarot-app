import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/lib/api/stream", () => ({
  postStream: vi.fn().mockResolvedValue("streamed text"),
}));

describe("ai api", () => {
  it("routes counseling chat, result, and talisman requests to backend endpoints", async () => {
    const client = {
      post: vi.fn().mockResolvedValue({ imageUrl: "https://example.com/t.png", title: "T", explanation: "E" }),
    };

    const { createAiApi } = await import("../../src/services/ai-api");
    const { postStream } = await import("../../src/lib/api/stream");
    const api = createAiApi({ client: client as never });

    await api.streamCounselingChat({ message: "hello", history: [], locale: "ko" }, () => {});
    await api.streamCounselingResult(
      {
        userContext: "love?",
        cardSelection: {
          type: "single",
          cards: [{
            key: "/images/cards/major_06.webp",
            name: "The Lovers",
            isReversed: false,
            orientation: "upright",
          }],
        },
        locale: "en",
      },
      () => {},
    );
    await api.generateTalisman({
      type: "standalone",
      seedText: "focus",
      locale: "en",
      identifier: { guestId: "guest-1" },
    });

    expect(postStream).toHaveBeenNthCalledWith(
      1,
      "/api/chat/counseling/chat",
      { message: "hello", history: [], locale: "ko" },
      expect.any(Function),
    );
    expect(postStream).toHaveBeenNthCalledWith(
      2,
      "/api/chat/counseling/result",
      {
        userContext: "love?",
        cardSelection: {
          type: "single",
          cards: [{
            key: "/images/cards/major_06.webp",
            name: "The Lovers",
            isReversed: false,
            orientation: "upright",
          }],
        },
        locale: "en",
      },
      expect.any(Function),
    );
    expect(client.post).toHaveBeenCalledWith("/api/chat/talisman", {
      type: "standalone",
      seedText: "focus",
      locale: "en",
      identifier: { guestId: "guest-1" },
    });
  });
});
