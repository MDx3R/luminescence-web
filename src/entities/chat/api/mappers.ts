import type {
  AssistantContentBlock,
  AssistantInline,
  AssistantMessage,
  AssistantTrace,
  ChatCitation,
  ChatGenerationInfo,
  ChatMessage,
  ChatStatus,
  ChatSummary,
  ChatThread,
  TraceStep,
  TraceStepTone,
  UserMessage,
} from "@/entities/chat/model/types";
import type {
  ApiSseCitationDto,
  ApiSseGenerationInfoDto,
  ApiSseStepDto,
  ApiSseTraceDto,
} from "@/shared/api/sse";

/** Элемент списка `GET /api/v1/chats` и шапка `GET /api/v1/chats/{chat_id}`. */
export interface ApiChatSummaryDto {
  chat_id?: string;
  id?: string;
  title?: string;
  name?: string;
  folder_id?: string | null;
  agent_id?: string | null;
  agent_name?: string | null;
  model_override?: string | null;
  source_ids?: string[];
  all_library?: boolean;
  pinned?: boolean;
  status?: string | null;
  message_count?: number;
  created_at: string;
  updated_at?: string;
}

/** Элемент `GET /api/v1/chats/{chat_id}/messages` (`ChatMessageResponse`). */
export interface ApiChatMessageDto {
  message_id: string;
  chat_id: string;
  parent_id?: string | null;
  sequence?: number;
  role: string;
  status: string;
  text: string;
  citations?: ApiSseCitationDto[] | null;
  trace?: ApiSseTraceDto | null;
  generation_info?: ApiSseGenerationInfoDto | null;
  error_code?: string | null;
  created_at: string;
  updated_at?: string;
}

/** Ответ `GET /api/v1/chats/{chat_id}` (детали + история сообщений). */
export interface ApiChatDetailDto extends ApiChatSummaryDto {
  messages?: ApiChatMessageDto[];
}

function parseParagraphInlines(
  text: string,
  citationIndices?: ReadonlySet<number>
): AssistantInline[] {
  if (!citationIndices || citationIndices.size === 0) {
    return [{ type: "text", text }];
  }

  const inlines: AssistantInline[] = [];
  const re = /\[(\d+)\]/g;
  let lastIndex = 0;

  for (const match of text.matchAll(re)) {
    const start = match.index ?? 0;
    const rawNum = Number.parseInt(match[1] ?? "", 10);
    if (!citationIndices.has(rawNum)) continue;

    if (start > lastIndex) {
      inlines.push({ type: "text", text: text.slice(lastIndex, start) });
    }
    inlines.push({ type: "citation", index: rawNum });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < text.length) {
    inlines.push({ type: "text", text: text.slice(lastIndex) });
  }

  return inlines.length > 0 ? inlines : [{ type: "text", text }];
}

/**
 * Разбивает Markdown-текст ответа ассистента на абзацы (с inline-цитатами `[n]`)
 * и fenced-блоки кода.
 */
export function parseAssistantMarkdownBlocks(
  markdown: string,
  citationIndices?: ReadonlySet<number>
): AssistantContentBlock[] {
  const trimmed = markdown.trim();
  if (!trimmed) return [];

  const blocks: AssistantContentBlock[] = [];
  const fenceRe = /```[a-zA-Z0-9_-]*\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;

  const pushParagraphs = (segment: string) => {
    for (const para of segment.split(/\r?\n{2,}/)) {
      const clean = para.trim();
      if (clean) {
        blocks.push({
          type: "paragraph",
          inlines: parseParagraphInlines(clean, citationIndices),
        });
      }
    }
  };

  for (const match of trimmed.matchAll(fenceRe)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      pushParagraphs(trimmed.slice(lastIndex, start));
    }
    const codeText = (match[1] ?? "").replace(/\r?\n$/, "");
    blocks.push({ type: "code", text: codeText });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < trimmed.length) {
    pushParagraphs(trimmed.slice(lastIndex));
  }

  return blocks;
}

/** Преобразует массив RAG-цитат из API/SSE в доменный список `ChatCitation[]`. */
export function mapApiCitations(
  raw: readonly ApiSseCitationDto[] | null | undefined
): ChatCitation[] | undefined {
  if (!raw || raw.length === 0) return undefined;
  return raw.map((item) => {
    const lowerName = item.source_name.toLowerCase();
    const tone: ChatCitation["tone"] = lowerName.endsWith(".pdf")
      ? "pdf"
      : lowerName.endsWith(".doc") || lowerName.endsWith(".docx")
        ? "doc"
        : lowerName.endsWith(".csv") || lowerName.endsWith(".xlsx")
          ? "csv"
          : "info";
    const isWeb =
      lowerName.startsWith("http://") || lowerName.startsWith("https://");
    return {
      index: item.index,
      sourceId: item.source_id,
      title: item.source_name,
      tone,
      sourceType: isWeb ? "web" : "library",
      where: item.where_label ?? item.heading ?? "",
      quote: item.quote_excerpt ?? undefined,
    };
  });
}

function mapStepTone(stepType: string): TraceStepTone {
  const lower = stepType.toLowerCase();
  if (
    lower.includes("retriev") ||
    lower.includes("search") ||
    lower.includes("source")
  ) {
    return "book";
  }
  if (lower.includes("web")) return "web";
  if (lower.includes("route") || lower.includes("agent")) return "route";
  if (lower.includes("answer") || lower.includes("gen")) return "answer";
  return "think";
}

/** Преобразует список шагов трассы (`trace.steps`) в `AssistantTrace`. */
export function mapApiTrace(
  rawSteps: readonly ApiSseStepDto[] | null | undefined,
  workingOverride?: boolean
): AssistantTrace | undefined {
  if (!rawSteps || rawSteps.length === 0) return undefined;
  const hasRunning =
    workingOverride ?? rawSteps.some((step) => step.status === "running");
  const steps: TraceStep[] = rawSteps.map((step, idx) => ({
    id: step.id ?? `step-${idx + 1}`,
    tone: mapStepTone(step.kind ?? step.step_type ?? ""),
    label: step.label,
    summary: step.detail ?? "",
    detail: step.detail,
  }));

  const count = steps.length;
  const label = hasRunning
    ? (steps[steps.length - 1]?.label ?? "Думает…")
    : count === 1
      ? "1 шаг"
      : count < 5
        ? `${count} шага`
        : `${count} шагов`;

  return {
    label,
    working: hasRunning,
    steps,
  };
}

/** Преобразует `generation_info` из ответа/SSE в `ChatGenerationInfo`. */
export function mapApiGenerationInfo(
  raw: ApiSseGenerationInfoDto | null | undefined
): ChatGenerationInfo | undefined {
  const resolvedModel = raw?.model ?? raw?.model_id ?? null;
  if (!raw || (!resolvedModel && raw.duration_ms == null)) return undefined;
  const modelName = resolvedModel ?? "DeepSeek";
  const seconds =
    typeof raw.duration_ms === "number"
      ? `${(raw.duration_ms / 1000).toFixed(1)} с`
      : "—";
  return {
    headline: `${modelName} · ${seconds}`,
    kpis: [
      { label: "Модель", value: modelName, sub: "OpenRouter" },
      { label: "Время", value: seconds, sub: "генерация" },
    ],
    sides: [
      { label: "Вход", total: "—", rows: [] },
      { label: "Выход", total: "—", rows: [] },
    ],
  };
}

function mapAssistantStatus(status: string): AssistantMessage["status"] {
  if (status === "failed") return "error";
  if (
    status === "pending" ||
    status === "processing" ||
    status === "streaming"
  ) {
    return "writing";
  }
  return "ready";
}

function mapChatStatus(raw: string | null | undefined): ChatStatus {
  if (raw === "working" || raw === "running" || raw === "streaming") {
    return "working";
  }
  if (raw === "waiting") return "waiting";
  if (raw === "unread" || raw === "new") return "unread";
  if (raw === "error" || raw === "failed") return "error";
  return "idle";
}

/** Преобразует `ChatMessageResponse` в `ChatMessage`. */
export function mapApiChatMessage(
  dto: ApiChatMessageDto,
  agentInfo?: { id: string | null; name: string | null }
): ChatMessage {
  if (dto.role === "user") {
    const userMsg: UserMessage = {
      id: dto.message_id,
      role: "user",
      createdAt: dto.created_at,
      text: dto.text,
    };
    return userMsg;
  }

  const mappedStatus = mapAssistantStatus(dto.status);
  const citations = mapApiCitations(dto.citations);
  const citationIndexSet = citations
    ? new Set(citations.map((item) => item.index))
    : undefined;
  const trace = mapApiTrace(dto.trace?.steps, mappedStatus === "writing");
  const generationInfo = mapApiGenerationInfo(dto.generation_info);
  const assistantName = agentInfo?.name?.trim() || "Ассистент";

  const assistantMsg: AssistantMessage = {
    id: dto.message_id,
    role: "assistant",
    createdAt: dto.created_at,
    status: mappedStatus,
    head: {
      agentId: agentInfo?.id ?? "universal",
      name: assistantName,
      initial: assistantName.slice(0, 1).toUpperCase() || "А",
      tone: "accent",
      meta:
        dto.generation_info?.model ??
        dto.generation_info?.model_id ??
        undefined,
    },
    trace,
    citations,
    generationInfo,
    blocks: parseAssistantMarkdownBlocks(dto.text, citationIndexSet),
    errorText:
      mappedStatus === "error"
        ? dto.text || dto.error_code || "Не удалось сформировать ответ"
        : undefined,
  };
  return assistantMsg;
}

/** Преобразует `ChatResponse` + `ChatMessageResponse[]` в `ChatThread`. */
export function mapApiChatThread(
  chat: ApiChatDetailDto,
  messagesOverride?: readonly ApiChatMessageDto[]
): ChatThread {
  const rawMessages = messagesOverride ?? chat.messages ?? [];
  const orderedMessages = [...rawMessages]
    .filter((msg) => msg.role !== "system")
    .sort((a, b) => {
      if (
        typeof a.sequence === "number" &&
        typeof b.sequence === "number" &&
        a.sequence !== b.sequence
      ) {
        return a.sequence - b.sequence;
      }
      return a.created_at.localeCompare(b.created_at);
    });

  const mappedMessages = orderedMessages.map((msg) =>
    mapApiChatMessage(msg, {
      id: chat.agent_id ?? null,
      name: chat.agent_name ?? null,
    })
  );

  const lastMessage = mappedMessages[mappedMessages.length - 1];
  let chatStatus: ChatStatus = mapChatStatus(chat.status);
  if (lastMessage?.role === "assistant") {
    if (lastMessage.status === "writing") chatStatus = "working";
    else if (lastMessage.status === "error") chatStatus = "error";
  }

  const updatedAt =
    lastMessage?.createdAt ?? chat.updated_at ?? chat.created_at;

  return {
    id: chat.chat_id ?? chat.id ?? "",
    title: chat.title ?? chat.name ?? "Чат",
    folderId: chat.folder_id ?? null,
    agentId: chat.agent_id ?? "universal",
    sourceIds: [...(chat.source_ids ?? [])],
    modelOverride: chat.model_override ?? null,
    status: chatStatus,
    updatedAt,
    temporaryPermissions: [],
    messages: mappedMessages,
  };
}

/** Преобразует элемент `GET /api/v1/chats` в `ChatSummary`. */
export function mapApiChatSummary(dto: ApiChatSummaryDto): ChatSummary {
  return {
    id: dto.chat_id ?? dto.id ?? "",
    title: dto.title ?? dto.name ?? "Чат",
    folderId: dto.folder_id ?? null,
    agentId: dto.agent_id ?? "universal",
    status: mapChatStatus(dto.status),
    updatedAt: dto.updated_at ?? dto.created_at,
    messageCount: dto.message_count ?? 0,
  };
}
