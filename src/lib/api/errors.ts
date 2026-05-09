export type ApiErrorBody = string | Record<string, unknown> | null;

export type ApiErrorOptions = {
  status: number;
  statusText: string;
  url: string;
  body: ApiErrorBody;
  message?: string;
  cause?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;
  readonly body: ApiErrorBody;

  constructor({ status, statusText, url, body, message, cause }: ApiErrorOptions) {
    super(message ?? `Request failed with status ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
    this.url = url;
    this.body = body;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

function isJsonContentType(contentType: string | null): boolean {
  return Boolean(contentType && (contentType.includes("application/json") || contentType.includes("+json")));
}

function looksLikeJson(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.startsWith("{") || trimmed.startsWith("[");
}

async function readResponseText(response: Response): Promise<string> {
  return response.text();
}

export async function parseResponseBody(response: Response, fallbackUrl = response.url): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const contentType = response.headers.get("content-type");
  const text = await readResponseText(response);

  if (!text.trim()) {
    return null;
  }

  if (isJsonContentType(contentType) || looksLikeJson(text)) {
    try {
      return JSON.parse(text);
    } catch (cause) {
      throw new ApiError({
        status: response.status,
        statusText: response.statusText,
        url: fallbackUrl,
        body: text,
        message: "Failed to parse JSON response",
        cause,
      });
    }
  }

  return text;
}

async function readErrorResponseBody(response: Response): Promise<ApiErrorBody> {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const contentType = response.headers.get("content-type");
  const text = await readResponseText(response);

  if (!text.trim()) {
    return null;
  }

  if (isJsonContentType(contentType) || looksLikeJson(text)) {
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch {
      return text;
    }
  }

  return text;
}

export async function throwForNonOkResponse(response: Response, fallbackUrl = response.url): Promise<never> {
  const body = await readErrorResponseBody(response);

  throw new ApiError({
    status: response.status,
    statusText: response.statusText,
    url: fallbackUrl,
    body,
    message: body && typeof body === "object" && "message" in body && typeof body.message === "string"
      ? body.message
      : `Request failed with status ${response.status}`,
  });
}
