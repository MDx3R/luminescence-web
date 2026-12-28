import type { TileTone } from "@/shared/ui/tile";

/** Шесть канонических прав агента (Agents.dc.html / Confirm.dc.html). */
export type ChatPermissionId =
  "sources" | "web" | "edit" | "create" | "delete" | "code";

export const CANONICAL_PERMISSIONS = [
  { id: "sources", label: "Поиск по источникам" },
  { id: "web", label: "Поиск в интернете" },
  { id: "edit", label: "Правка документов" },
  { id: "create", label: "Создание документов" },
  { id: "delete", label: "Удаление документов" },
  { id: "code", label: "Выполнение кода и расчётов" },
] as const satisfies readonly { id: ChatPermissionId; label: string }[];

export const PERMISSION_LABELS: Record<ChatPermissionId, string> = {
  sources: "Поиск по источникам",
  web: "Поиск в интернете",
  edit: "Правка документов",
  create: "Создание документов",
  delete: "Удаление документов",
  code: "Выполнение кода и расчётов",
};

/** Временное разрешение, выданное пользователем на время текущего чата. */
export interface TemporaryPermissionGrant {
  permissionId: ChatPermissionId;
  scope: "once" | "chat";
  grantedAt: string;
}

/** Упоминание в сообщении пользователя: @агент или #документ / #источник. */
export type MessageMention =
  | {
      kind: "agent";
      agentId: string;
      label: string;
    }
  | {
      kind: "document";
      documentId: string;
      label: string;
    }
  | {
      kind: "source";
      sourceId: string;
      label: string;
    };

/** Ответ пользователя на один вопрос из карточки Ask. */
export interface UserAnswerItem {
  questionId: string;
  question: string;
  answer: string;
  skipped?: boolean;
}

/** Текстовый или упоминательный сегмент реплики пользователя. */
export type UserMessageSegment =
  { type: "text"; text: string } | { type: "mention"; mention: MessageMention };

/** Заголовок агента над ответом. */
export interface AssistantHead {
  agentId: string;
  name: string;
  initial: string;
  tone: TileTone;
  meta?: string;
}

/** Тип шага рассуждений и вызовов инструментов. */
export type TraceStepTone = "route" | "think" | "book" | "web" | "answer";

export interface TraceStep {
  id: string;
  tone: TraceStepTone;
  label: string;
  summary?: string;
  durationLabel?: string;
  detail?: string;
}

export interface AssistantTrace {
  label: string;
  meta?: string;
  working?: boolean;
  steps: TraceStep[];
}

/** Делегирование подзадачи другому агенту (оркестратор). */
export interface HandoffItem {
  id: string;
  agentId: string;
  name: string;
  initial: string;
  tone: TileTone;
  task: string;
  status: "busy" | "done";
}

export interface DelegatedReply {
  head: AssistantHead;
  paragraphs: string[];
}

/** Цитируемый источник в ответе ассистента. */
export interface ChatCitation {
  index: number;
  sourceId: string;
  title: string;
  where?: string;
  sourceType: "library" | "web";
  tone?: TileTone;
  quote?: string;
  highlight?: string;
}

/** Строка диффа внутри карточки FileEdits. */
export interface FileEditLine {
  type: "add" | "del" | "ctx";
  text: string;
}

export type FileEditDecision = "pending" | "applied" | "reverted";

/** Изменение одного файла внутри многофайловой карточки папки. */
export interface FolderFileEditItem {
  id: string;
  documentId?: string;
  path: string;
  added: number;
  removed: number;
  state: FileEditDecision;
  lines: FileEditLine[];
}

/** Карточка правок файла(ов), привязанная к ответу ассистента. */
export type ChatFileEdits =
  | {
      variant: "inline";
      id: string;
      documentId?: string;
      title: string;
      status: "applied" | "pending";
      statusLabel?: string;
      added: number;
      removed: number;
      lines: FileEditLine[];
    }
  | {
      variant: "folder";
      id: string;
      title: string;
      files: FolderFileEditItem[];
    };

/** Вариант ответа в карточке Ask. */
export interface AskOption {
  id: string;
  label: string;
  sub?: string;
  recommended?: boolean;
}

export interface AskQuestion {
  id: string;
  question: string;
  multi?: boolean;
  options: AskOption[];
  customPlaceholder?: string;
}

export interface AskPayload {
  id: string;
  label?: string;
  questions: AskQuestion[];
  status: "pending" | "answered" | "skipped";
  answers?: UserAnswerItem[];
}

/** Запрос подтверждения действия (Confirm) по каноническому праву. */
export interface ConfirmPayload {
  id: string;
  permissionId: ChatPermissionId;
  label?: string;
  title: string;
  subtitle?: string;
  files?: { id: string; name: string }[];
  danger?: boolean;
  allowLabel?: string;
  rejectLabel?: string;
  allowForChat?: boolean;
  status: "pending" | "allowed-once" | "allowed-chat" | "denied";
  note?: string;
}

export interface DecisionLine {
  id: string;
  text: string;
  rejected?: boolean;
  canUndo?: boolean;
}

export interface GenerationInfoKpi {
  label: string;
  value: string;
  sub: string;
}

export interface GenerationInfoBreakdownRow {
  label: string;
  value: string;
  widthPercent: number;
  colorToken: string;
}

export interface GenerationInfoSide {
  label: string;
  total: string;
  rows: GenerationInfoBreakdownRow[];
}

export interface ChatGenerationInfo {
  headline: string;
  kpis: GenerationInfoKpi[];
  sides: [GenerationInfoSide, GenerationInfoSide];
}

export type FollowUpItem =
  | {
      id: string;
      kind: "saving";
      label: string;
    }
  | {
      id: string;
      kind: "saved";
      label: string;
      sourceId?: string;
    }
  | {
      id: string;
      kind: "action";
      label: string;
      prompt: string;
      saveable?: boolean;
      saved?: boolean;
    };

/** Сегмент абзаца ассистента: обычный текст или ссылка [n]. */
export type AssistantInline =
  { type: "text"; text: string } | { type: "citation"; index: number };

export type AssistantContentBlock =
  | { type: "paragraph"; inlines: AssistantInline[] }
  | { type: "code"; text: string };

export interface UserMessage {
  id: string;
  role: "user";
  createdAt: string;
  text: string;
  segments?: UserMessageSegment[];
  quote?: string;
  answers?: UserAnswerItem[];
}

export interface AssistantMessage {
  id: string;
  role: "assistant";
  createdAt: string;
  status: "writing" | "ready" | "error";
  head?: AssistantHead;
  compact?: boolean;
  trace?: AssistantTrace;
  handoffs?: HandoffItem[];
  delegatedReply?: DelegatedReply;
  blocks: AssistantContentBlock[];
  citations?: ChatCitation[];
  decisionLines?: DecisionLine[];
  fileEdits?: ChatFileEdits;
  ask?: AskPayload;
  confirm?: ConfirmPayload;
  errorText?: string;
  generationInfo?: ChatGenerationInfo;
  followUps?: FollowUpItem[];
}

export type ChatMessage = UserMessage | AssistantMessage;

export type ChatStatus = "idle" | "working" | "waiting" | "unread" | "error";

/** Полное состояние чата (серверная сущность в TanStack Query). */
export interface ChatThread {
  id: string;
  title: string;
  folderId: string | null;
  agentId: string;
  /** Идентификаторы источников, прикреплённых к чату (`ChatResponse.sources` в Luminary). */
  sourceIds?: string[];
  /** Переопределение модели на уровне чата; null означает наследование от агента. */
  modelOverride: string | null;
  status: ChatStatus;
  updatedAt: string;
  temporaryPermissions: TemporaryPermissionGrant[];
  messages: ChatMessage[];
}

/** Сводка чата для списков (сайдбар, главная, папка). */
export interface ChatSummary {
  id: string;
  title: string;
  folderId: string | null;
  agentId: string;
  status: ChatStatus;
  updatedAt: string;
  messageCount: number;
}
