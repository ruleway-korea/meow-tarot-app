import { beforeEach, describe, expect, it, vi } from "vitest";

describe("api client", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("prefixes requests with the configured base url, uses GET, and parses JSON responses", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true, value: 42 }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    const { createApiClient } = await import("../../src/lib/api/client");

    const client = createApiClient({
      baseUrl: "https://api.example.com/v1/",
      apiKey: "shared-app-key",
      fetchImpl,
    });

    await expect(client.get("/readings/abc")).resolves.toEqual({ ok: true, value: 42 });

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/v1/readings/abc",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          "x-api-key": "shared-app-key",
        }),
      }),
    );
  });

  it("includes bearer auth when provided and fails closed when the resolved token is empty", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    const { createApiClient } = await import("../../src/lib/api/client");
    const { ApiError } = await import("../../src/lib/api/errors");

    const client = createApiClient({
      baseUrl: "https://api.example.com",
      apiKey: "shared-app-key",
      fetchImpl,
      bearerToken: async () => "token-123",
    });

    await expect(client.authenticatedRequest("/secure")).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/secure",
      expect.objectContaining({
        headers: expect.objectContaining({
          "x-api-key": "shared-app-key",
          authorization: "Bearer token-123",
        }),
      }),
    );

    const closedClient = createApiClient({
      baseUrl: "https://api.example.com",
      apiKey: "shared-app-key",
      fetchImpl,
      bearerToken: async () => null,
    });

    const closedRequest = closedClient.authenticatedRequest("/secure");

    await expect(closedRequest).rejects.toBeInstanceOf(ApiError);
    await expect(closedRequest).rejects.toMatchObject({
      message: "Bearer token is required for authenticated requests",
      status: 0,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("parses non-2xx api errors and preserves request body behavior for post", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ message: "not allowed", code: "forbidden" }), {
        status: 403,
        statusText: "Forbidden",
        headers: {
          "Content-Type": "application/json",
        },
      }),
    ).mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }),
    );

    const { createApiClient } = await import("../../src/lib/api/client");
    const { ApiError } = await import("../../src/lib/api/errors");

    const client = createApiClient({
      baseUrl: "https://api.example.com",
      apiKey: "shared-app-key",
      fetchImpl,
      defaultHeaders: {
        "x-app": "meow",
      },
    });

    const forbiddenRequest = client.get("/forbidden");

    await expect(forbiddenRequest).rejects.toBeInstanceOf(ApiError);
    await expect(forbiddenRequest).rejects.toMatchObject({
      message: "not allowed",
      status: 403,
      statusText: "Forbidden",
      body: { message: "not allowed", code: "forbidden" },
      url: "https://api.example.com/forbidden",
    });

    await expect(
      client.post("/readings", { foo: "bar" }, { headers: { "x-request-id": "req-1" } }),
    ).resolves.toEqual({ ok: true });

    expect(fetchImpl).toHaveBeenLastCalledWith(
      "https://api.example.com/readings",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ foo: "bar" }),
        headers: expect.objectContaining({
          "content-type": "application/json",
          "x-api-key": "shared-app-key",
          "x-app": "meow",
          "x-request-id": "req-1",
        }),
      }),
    );
  });
});
