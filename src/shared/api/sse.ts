export type LuminaryStreamState = "start" | "delta" | "end" | "error";
export type LuminaryStreamAuthor = "system" | "user" | "assistant";
export type LuminaryMessageStatus =
  "pending" | "processing" | "streaming" | "completed" | "failed" | "cancelled";

/**
 * Канонический SSE-чанк Luminary (`StreamingMessageResponse`):
 * `data: {"message_id":"...","state":"delta","content":"...","author":"assistant","status":"streaming"}\n\n`
 */
export interface LuminaryStreamChunk {
  message_id: string;
  state: LuminaryStreamState;
  content: string;
  author: LuminaryStreamAuthor;
  status: LuminaryMessageStatus;
}

const VALID_STATES = new Set<string>(["start", "delta", "end", "error"]);
const VALID_AUTHORS = new Set<string>(["system", "user", "assistant"]);
const VALID_STATUSES = new Set<string>([
  "pending",
  "processing",
  "streaming",
  "completed",
  "failed",
  "cancelled",
]);

export function isLuminaryStreamChunk(
  value: unknown
): value is LuminaryStreamChunk {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  // После проверки на не-null объект без массива сужаем тип для валидации полей SSE-чанка.
  const obj = value as Record<string, unknown>;
  return (
    typeof obj.message_id === "string" &&
    typeof obj.state === "string" &&
    VALID_STATES.has(obj.state) &&
    typeof obj.content === "string" &&
    typeof obj.author === "string" &&
    VALID_AUTHORS.has(obj.author) &&
    typeof obj.status === "string" &&
    VALID_STATUSES.has(obj.status)
  );
}

/**
 * Разбирает SSE-поток `text/event-stream` от эндпоинтов Luminary:
 * - `POST /api/v1/chats/{chat_id}/messages/{message_id}/response`
 * - `POST /api/v1/folders/{folder_id}/editor/inline/stream`
 * - `POST /api/v1/folders/{folder_id}/editor/autocomplete/stream`
 *
 * Возвращает накопленный текст всех `state === "delta"` фрагментов.
 */
export async function readLuminarySseStream(
  response: Response,
  onChunk?: (chunk: LuminaryStreamChunk, accumulated: string) => void
): Promise<string> {
  if (!response.body) return "";

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let accumulated = "";

  const processEventBlock = (rawBlock: string) => {
    const lines = rawBlock.split(/\r?\n/);
    const dataLines: string[] = [];
    for (const line of lines) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length === 0) return;

    const payloadText = dataLines.join("\n").trim();
    if (!payloadText) return;

    let parsed: unknown;
    try {
      parsed = JSON.parse(payloadText);
    } catch {
      return;
    }

    if (!isLuminaryStreamChunk(parsed)) return;

    if (parsed.state === "delta") {
      accumulated += parsed.content;
    }
    onChunk?.(parsed, accumulated);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      // Нормализуем CRLF в LF, чтобы корректно делить фреймы `\r\n\r\n` за прокси.
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

      let delimiterIdx = buffer.indexOf("\n\n");
      while (delimiterIdx !== -1) {
        const block = buffer.slice(0, delimiterIdx);
        buffer = buffer.slice(delimiterIdx + 2);
        processEventBlock(block);
        delimiterIdx = buffer.indexOf("\n\n");
      }
    }

    buffer += decoder.decode().replace(/\r\n/g, "\n");
    if (buffer.trim()) {
      processEventBlock(buffer);
    }
  } finally {
    reader.releaseLock();
  }

  return accumulated;
}
