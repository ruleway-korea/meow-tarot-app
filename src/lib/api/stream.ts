import { getAppEnv } from "../env";

export type StreamChunk = { text: string };

function joinUrl(baseUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const base = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const normalized = path.startsWith("/") ? path.slice(1) : path;
  return `${base}${normalized}`;
}

export async function postStream(
  path: string,
  body: unknown,
  onChunk: (chunk: StreamChunk) => void,
): Promise<string> {
  const env = getAppEnv();
  const url = joinUrl(env.apiBaseUrl, path);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (env.appApiKey) headers["x-api-key"] = env.appApiKey;

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const err = await response.json();
      detail = (err as { error?: string }).error ?? detail;
    } catch {
      // ignore
    }
    throw new Error(detail || `API Error: ${response.status}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let fullText = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      for (const line of chunk.split("\n")) {
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;
        try {
          const data = JSON.parse(jsonStr) as StreamChunk;
          if (data.text) {
            fullText += data.text;
            onChunk(data);
          }
        } catch {
          // skip malformed lines
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullText;
}
