import type {
  CommentMessageItem,
  DocumentCommentThread,
  DocumentRecord,
} from "@/entities/document";
import { getNow } from "@/shared/lib/clock";
import type { TileTone } from "@/shared/ui/tile";

export interface ParsedAgentMention {
  mention?: string;
  agentName?: string;
  body: string;
}

export interface AvailableCommentAgent {
  id: string;
  name: string;
  initial: string;
  tone: TileTone;
}

/**
 * Извлекает упоминание `@Агент` из начала текста комментария.
 * Если список агентов передан, приоритетно ищет точное совпадение по имени
 * (включая многословные имена вроде «@Аналитик литературы»).
 */
export function extractAgentMention(
  rawText: string,
  agents: readonly AvailableCommentAgent[] = []
): ParsedAgentMention {
  const trimmed = rawText.trim();
  if (!trimmed.startsWith("@")) {
    return { body: trimmed };
  }

  const lower = trimmed.toLowerCase();
  const sortedAgents = [...agents].sort(
    (a, b) => b.name.length - a.name.length
  );
  for (const agent of sortedAgents) {
    const prefix = `@${agent.name.toLowerCase()}`;
    if (
      lower === prefix ||
      lower.startsWith(`${prefix} `) ||
      lower.startsWith(`${prefix},`) ||
      lower.startsWith(`${prefix}:`)
    ) {
      const rest = trimmed
        .slice(prefix.length)
        .replace(/^[,:\s]+/, "")
        .trim();
      return {
        mention: `@${agent.name}`,
        agentName: agent.name,
        body: rest,
      };
    }
  }

  const fallback = /^@([^\s,.:;!?]+)(?:[,:\s]+([\s\S]*))?$/.exec(trimmed);
  if (!fallback || !fallback[1]) {
    return { body: trimmed };
  }
  const agentName = fallback[1];
  return {
    mention: `@${agentName}`,
    agentName,
    body: (fallback[2] ?? "").trim(),
  };
}

function formatClockHHMM(iso: string): string {
  const match = /T(\d{2}:\d{2})/.exec(iso);
  return match?.[1] ?? "сейчас";
}

export interface CreateCommentThreadInput {
  id: string;
  messageId: string;
  quote: string;
  anchorFrom: number;
  anchorTo: number;
  rawText: string;
  agents?: readonly AvailableCommentAgent[];
}

/** Создаёт новую ветку комментария пользователя (и помечает агента при @упоминании). */
export function createUserCommentThread(
  input: CreateCommentThreadInput
): DocumentCommentThread {
  const parsed = extractAgentMention(input.rawText, input.agents);
  const nowLabel = formatClockHHMM(getNow());
  const matchedAgent = parsed.agentName
    ? (input.agents ?? []).find(
        (item) => item.name.toLowerCase() === parsed.agentName?.toLowerCase()
      )
    : undefined;

  const agentInfo = parsed.agentName
    ? {
        agentId: matchedAgent?.id ?? "folder-agent",
        name: matchedAgent?.name ?? parsed.agentName,
        initial:
          matchedAgent?.initial ?? parsed.agentName.slice(0, 1).toUpperCase(),
        tone: matchedAgent?.tone ?? ("accent" as TileTone),
      }
    : undefined;

  return {
    id: input.id,
    quote: input.quote,
    anchorFrom: input.anchorFrom,
    anchorTo: input.anchorTo,
    status: agentInfo ? "agent-mention" : "default",
    resolved: false,
    agent: agentInfo,
    messages: [
      {
        id: input.messageId,
        author: "Вы",
        authorInitial: "Д",
        authorTone: "folder",
        time: nowLabel,
        mention: parsed.mention,
        text: parsed.body || "Проверить выделенный фрагмент",
      },
    ],
  };
}

export interface BuildAgentCommentReplyInput {
  id: string;
  agentName: string;
  agentInitial?: string;
  agentTone?: TileTone;
  quote: string;
  prompt: string;
}

/** Формирует детерминированный мок-ответ агента в ветке комментария к фрагменту. */
export function buildMockAgentCommentReply(
  input: BuildAgentCommentReplyInput
): CommentMessageItem {
  const cleanQuote = input.quote.trim().slice(0, 64);
  const cleanPrompt = input.prompt.trim().toLowerCase();
  const nowLabel = formatClockHHMM(getNow());

  let replyText = cleanQuote
    ? `Проверил фрагмент «${cleanQuote}» по материалам папки: формулировка согласована с источниками, рекомендую добавить явную ссылку на ГОСТ или обзор.`
    : "Проверил фрагмент по материалам папки: замечаний по структуре нет, можно уточнить терминологию.";

  if (cleanPrompt.includes("пример")) {
    replyText =
      "Подобрал пример из «Систематического обзора RAG-систем.pdf» (с. 3): снижение доли фактических ошибок подтверждено на контрольной выборке из 120 запросов.";
  } else if (cleanPrompt.includes("сократ") || cleanPrompt.includes("короче")) {
    replyText =
      "Предлагаю сократить фразу без потери смысла: оставить основной вывод и вынести пояснение в сноску.";
  } else if (cleanPrompt.includes("гост") || cleanPrompt.includes("ссыл")) {
    replyText =
      "По ГОСТ Р 7.0.100-2018 (п. 5.6) электронную ссылку оформляют с указанием URL и даты обращения в формате ДД.ММ.ГГГГ.";
  }

  return {
    id: input.id,
    author: input.agentName,
    authorInitial:
      input.agentInitial ?? input.agentName.slice(0, 1).toUpperCase(),
    authorTone: input.agentTone ?? "accent",
    time: nowLabel,
    text: replyText,
  };
}

/** Повторно открывает ранее решённую ветку комментария. */
export function reopenCommentThread(
  doc: DocumentRecord,
  threadId: string
): DocumentRecord {
  return {
    ...doc,
    comments: doc.comments.map((thread) =>
      thread.id === threadId
        ? { ...thread, resolved: false, status: "default" }
        : thread
    ),
  };
}

export type DocumentExportFormat =
  "md" | "docx" | "pdf" | "html" | "tex" | "odt" | "txt";

export interface DocumentExportPayload {
  fileName: string;
  content: string;
  mimeType: string;
}

/** Убирает базовую markdown-разметку для экспорта документа в обычный текст (.txt). */
function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<\/?u>/g, "")
    .trim();
}

const EXPORT_MIME_TYPES: Record<DocumentExportFormat, string> = {
  md: "text/markdown;charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  html: "text/html;charset=utf-8",
  tex: "application/x-tex;charset=utf-8",
  odt: "application/vnd.oasis.opendocument.text",
  txt: "text/plain;charset=utf-8",
};

/** Подготавливает имя файла, содержимое и MIME-тип для экспорта документа. */
export function buildDocumentExportPayload(
  doc: Pick<DocumentRecord, "title" | "markdown">,
  format: DocumentExportFormat
): DocumentExportPayload {
  const baseTitle = doc.title.trim() || "document";
  const content =
    format === "txt" ? markdownToPlainText(doc.markdown) : doc.markdown;
  return {
    fileName: `${baseTitle}.${format}`,
    content,
    mimeType: EXPORT_MIME_TYPES[format],
  };
}
