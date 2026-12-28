export interface ApiSseStepDto {
  id?: string;
  kind?: string;
  step_type?: string;
  label: string;
  detail?: string;
  status?: "running" | "done" | string;
}

export interface ApiSseCitationDto {
  index: number;
  source_id: string;
  source_name: string;
  heading?: string | null;
  where_label?: string | null;
  quote_excerpt?: string | null;
}

export interface ApiSseGenerationInfoDto {
  model?: string | null;
  model_id?: string | null;
  duration_ms?: number | null;
}

export interface ApiSseTraceDto {
  steps: ApiSseStepDto[];
}

export type ApiSseEvent =
  | {
      type: "start";
      message_id?: string;
      status?: string;
    }
  | {
      type: "step";
      message_id?: string;
      step: ApiSseStepDto;
    }
  | {
      type: "citations";
      message_id?: string;
      citations: ApiSseCitationDto[];
    }
  | {
      type: "delta";
      message_id?: string;
      content: string;
    }
  | {
      type: "done";
      message_id?: string;
      status?: "completed" | "cancelled" | string;
      text?: string;
      content?: string;
      citations?: ApiSseCitationDto[];
      trace?: ApiSseTraceDto | null;
      generation_info?: ApiSseGenerationInfoDto | null;
    }
  | {
      type: "error";
      message_id?: string;
      status?: string;
      error: string;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Проверяет, соответствует ли JSON-объект единому SSE-формату luminescence API. */
export function isApiSseEvent(value: unknown): value is ApiSseEvent {
  if (!isRecord(value) || typeof value.type !== "string") return false;
  switch (value.type) {
    case "start":
      return true;
    case "delta":
      return typeof value.content === "string";
    case "step":
      return (
        isRecord(value.step) &&
        (typeof value.step.kind === "string" ||
          typeof value.step.step_type === "string") &&
        typeof value.step.label === "string"
      );
    case "citations":
      return Array.isArray(value.citations);
    case "done":
      return true;
    case "error":
      return typeof value.error === "string";
    default:
      return false;
  }
}

/**
 * Разбирает SSE-поток `text/event-stream` (`data: <JSON>\n\n`) от luminescence API:
 * - `POST /api/v1/chats/{chat_id}/messages/{message_id}/stream`
 * - `POST /api/v1/chats/{chat_id}/messages/{message_id}/regenerate`
 * - `POST /api/v1/folders/{folder_id}/documents/{document_id}/ai/inline/stream`
 * - `POST /api/v1/folders/{folder_id}/documents/{document_id}/ai/autocomplete/stream`
 *
 * Возвращает накопленный текст ответа (`done.text` / `done.content` если передан, иначе сумма `delta.content`).
 */
export async function readApiSseStream(
  response: Response,
  onEvent?: (event: ApiSseEvent, accumulated: string) => void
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

    if (!isApiSseEvent(parsed)) return;

    if (parsed.type === "delta") {
      accumulated += parsed.content;
    } else if (parsed.type === "done") {
      const finalText =
        typeof parsed.text === "string"
          ? parsed.text
          : typeof parsed.content === "string"
            ? parsed.content
            : null;
      if (finalText !== null) {
        accumulated = finalText;
      }
    }
    onEvent?.(parsed, accumulated);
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
