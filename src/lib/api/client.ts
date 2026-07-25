import { ApiError, parseResponseBody, throwForNonOkResponse } from "./errors";

export type TokenSource = string | (() => string | null | Promise<string | null>);

export type ApiRequestOptions = Omit<RequestInit, "body" | "headers" | "method"> & {
  headers?: HeadersInit;
  body?: unknown;
  bearerToken?: TokenSource;
  method?: string;
};

export type ApiClientOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  bearerToken?: TokenSource;
  apiKey?: string;
  defaultHeaders?: HeadersInit;
};

export type ApiClient = {
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  get<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T>;
  authenticatedRequest<T>(path: string, options?: ApiRequestOptions): Promise<T>;
};

function isAbsoluteUrl(path: string): boolean {
  return /^https?:\/\//i.test(path);
}

function joinUrl(baseUrl: string, path: string): string {
  if (!baseUrl || isAbsoluteUrl(path)) {
    return path;
  }

  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && value.constructor === Object;
}

function mergeHeaders(...headersList: Array<HeadersInit | undefined>): Headers {
  const headers = new Headers();

  for (const entry of headersList) {
    if (!entry) {
      continue;
    }

    new Headers(entry).forEach((value: string, key: string) => {
      headers.set(key, value ?? "");
    });
  }

  return headers;
}

async function resolveToken(tokenSource?: TokenSource): Promise<string | null> {
  if (typeof tokenSource === "function") {
    const token = await tokenSource();
    return token?.trim() || null;
  }

  return tokenSource?.trim() || null;
}

async function prepareBody(body: unknown, headers: Headers): Promise<RequestInit["body"] | undefined> {
  if (body === undefined) {
    return undefined;
  }

  if (
    typeof FormData !== "undefined" && body instanceof FormData ||
    typeof Blob !== "undefined" && body instanceof Blob ||
    typeof ArrayBuffer !== "undefined" && body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body)
  ) {
    return body as BodyInit;
  }

  if (typeof body === "string") {
    return body;
  }

  if (isPlainObject(body)) {
    if (!headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }

    return JSON.stringify(body);
  }

  return String(body);
}

function normalizeHeaders(headers: Headers): Record<string, string> {
  const normalized: Record<string, string> = {};
  headers.forEach((value: string, key: string) => {
    normalized[key] = value ?? "";
  });
  return normalized;
}

async function createRequest<T>(
  fetchImpl: typeof fetch,
  baseUrl: string,
  defaultHeaders: HeadersInit | undefined,
  path: string,
  options: ApiRequestOptions,
  method: string,
  apiKey: string | undefined,
  bearerToken?: TokenSource,
  requireBearerToken = false,
): Promise<T> {
  const url = joinUrl(baseUrl, path);
  const headers = mergeHeaders(defaultHeaders, options.headers);
  const token = await resolveToken(options.bearerToken ?? bearerToken);

  if (requireBearerToken && !token) {
    throw new ApiError({
      status: 0,
      statusText: "",
      url,
      body: null,
      message: "Bearer token is required for authenticated requests",
    });
  }

  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }

  if (apiKey) {
    headers.set("x-api-key", apiKey);
  }

  const body = method === "GET" || method === "HEAD" ? undefined : await prepareBody(options.body, headers);
  const response = await fetchImpl(url, {
    ...options,
    method,
    body,
    headers: normalizeHeaders(headers),
  });

  if (!response.ok) {
    await throwForNonOkResponse(response, url);
  }

  return (await parseResponseBody(response, url)) as T;
}

export function createApiClient({
  baseUrl = "",
  fetchImpl = fetch,
  apiKey,
  bearerToken,
  defaultHeaders,
}: ApiClientOptions = {}): ApiClient {
  return {
    request: <T>(path: string, options: ApiRequestOptions = {}) =>
      createRequest<T>(fetchImpl, baseUrl, defaultHeaders, path, options, options.method ?? "GET", apiKey, bearerToken),
    get: <T>(path: string, options: ApiRequestOptions = {}) =>
      createRequest<T>(fetchImpl, baseUrl, defaultHeaders, path, options, "GET", apiKey, bearerToken),
    post: <T>(path: string, body?: unknown, options: ApiRequestOptions = {}) =>
      createRequest<T>(
        fetchImpl,
        baseUrl,
        defaultHeaders,
        path,
        {
          ...options,
          body,
        },
        "POST",
        apiKey,
        bearerToken,
      ),
    authenticatedRequest: <T>(path: string, options: ApiRequestOptions = {}) => {
      const tokenSource = options.bearerToken ?? bearerToken;

      if (!tokenSource) {
        throw new ApiError({
          status: 0,
          statusText: "",
          url: joinUrl(baseUrl, path),
          body: null,
          message: "Bearer token is required for authenticated requests",
        });
      }

      return createRequest<T>(
        fetchImpl,
        baseUrl,
        defaultHeaders,
        path,
        options,
        options.method ?? "GET",
        apiKey,
        tokenSource,
        true,
      );
    },
  };
}
