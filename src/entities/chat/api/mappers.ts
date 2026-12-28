import type {
  AssistantContentBlock,
  AssistantMessage,
  ChatMessage,
  ChatStatus,
  ChatSummary,
  ChatThread,
  UserMessage,
} from "@/entities/chat/model/types";

export interface LuminaryChatSourceItemDto {
  id: string;
  title: string;
  type: string;
  fetch_status: string;
  url?: string | null;
  file_id?: string | null;
  editable?: boolean | null;
}

/** Ответ `GET /api/v1/chats/{chat_id}` (`ChatResponse`). */
export interface LuminaryChatDetailDto {
  id: string;
  name: string;
  folder_id: string | null;
  assistant_id: string | null;
  assistant_name: string | null;
  sources: LuminaryChatSourceItemDto[];
  created_at: string;
}

/** Ответ элемента `GET /api/v1/chats/` (`ChatSummaryResponse`). */
export interface LuminaryChatSummaryDto {
  id: string;
  name: string;
  created_at: string;
}

export interface LuminaryMessageAttachmentDto {
  name: string;
  content_id: string;
  source_id: string | null;
}

/** Ответ элемента `GET /api/v1/chats/{chat_id}/messages` (`MessageResponse`). */
export interface LuminaryMessageDto {
  id: string;
  chat_id: string;
  role: string;
  status: string;
  content: string;
  tokens: number | null;
  created_at: string;
  edited_at: string;
  attachments: LuminaryMessageAttachmentDto[];
}

/** Разбивает Markdown-текст ответа ассистента на абзацы и fenced-блоки кода. */
export function parseAssistantMarkdownBlocks(
  markdown: string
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
          inlines: [{ type: "text", text: clean }],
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

/** Преобразует `MessageResponse` из Luminary в `ChatMessage`. */
export function mapLuminaryMessage(
  dto: LuminaryMessageDto,
  assistantInfo?: { id: string | null; name: string | null }
): ChatMessage {
  if (dto.role === "user") {
    const userMsg: UserMessage = {
      id: dto.id,
      role: "user",
      createdAt: dto.created_at,
      text: dto.content,
    };
    return userMsg;
  }

  const mappedStatus = mapAssistantStatus(dto.status);
  const assistantName = assistantInfo?.name || "Ассистент";
  const assistantMsg: AssistantMessage = {
    id: dto.id,
    role: "assistant",
    createdAt: dto.created_at,
    status: mappedStatus,
    head: {
      agentId: assistantInfo?.id ?? "universal",
      name: assistantName,
      initial: assistantName.trim().slice(0, 1).toUpperCase() || "А",
      tone: "accent",
    },
    blocks: parseAssistantMarkdownBlocks(dto.content),
    errorText:
      mappedStatus === "error"
        ? dto.content || "Не удалось сформировать ответ"
        : undefined,
  };
  return assistantMsg;
}

/** Преобразует `ChatResponse` + `MessageResponse[]` в `ChatThread`. */
export function mapLuminaryChatThread(
  chat: LuminaryChatDetailDto,
  messages: readonly LuminaryMessageDto[]
): ChatThread {
  // Luminary возвращает сообщения в порядке `created_at DESC`; сортируем по возрастанию
  // для хронологического отображения ленты и корректного вычисления последнего сообщения.
  const mappedMessages = [...messages]
    .filter((msg) => msg.role !== "system")
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((msg) =>
      mapLuminaryMessage(msg, {
        id: chat.assistant_id,
        name: chat.assistant_name,
      })
    );

  const lastMessage = mappedMessages[mappedMessages.length - 1];
  let chatStatus: ChatStatus = "idle";
  if (lastMessage?.role === "assistant") {
    if (lastMessage.status === "writing") chatStatus = "working";
    else if (lastMessage.status === "error") chatStatus = "error";
  }

  const updatedAt = lastMessage?.createdAt ?? chat.created_at;

  return {
    id: chat.id,
    title: chat.name,
    folderId: chat.folder_id,
    agentId: chat.assistant_id ?? "universal",
    sourceIds: chat.sources.map((src) => src.id),
    modelOverride: null,
    status: chatStatus,
    updatedAt,
    temporaryPermissions: [],
    messages: mappedMessages,
  };
}

/** Преобразует `ChatSummaryResponse` в `ChatSummary`. */
export function mapLuminaryChatSummary(
  dto: LuminaryChatSummaryDto,
  folderId: string | null = null
): ChatSummary {
  return {
    id: dto.id,
    title: dto.name,
    folderId,
    agentId: "universal",
    status: "idle",
    updatedAt: dto.created_at,
    messageCount: 0,
  };
}
