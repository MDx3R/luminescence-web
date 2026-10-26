import type { ModelChoice, ModelId } from "@/features/models/catalog";
import type { SourceSelection } from "@/features/sources/model";

/** Шаг хода ответа: выбор модели, рассуждение, вызов инструмента, ответ. */
export type AnswerStepKind =
  "route" | "reasoning" | "sources" | "web" | "answer";

export type AnswerStep = {
  kind: AnswerStepKind;
  /** Заголовок; у вызова инструмента — его имя. */
  title: string;
  summary: string;
  durationMs: number;
  /** Подробности для карты запроса: аргументы, результаты, выдержки. */
  detail: string;
  /** Шаг ещё выполняется. */
  running?: boolean;
};

/** Источник, на который опирается ответ: из библиотеки или из веба. */
export type CitedSource = {
  id: string;
  name: string;
  /** Где именно: страница, раздел, сайт. */
  location: string;
  origin: "library" | "web";
};

/** Найденный при ответе источник. */
export type SourceHit = {
  source: CitedSource;
  /** Номер ссылки в ответе; без номера — просмотрен, но не процитирован. */
  citation?: number;
  /** Релевантность фрагмента библиотеки; у веб-результатов её нет. */
  relevance?: number;
};

/** Текст абзаца или ссылка на источник по номеру. */
export type AnswerInline = string | { citation: number };

export type AnswerBlock =
  | { kind: "paragraph"; content: AnswerInline[] }
  | { kind: "code"; text: string };

/** Статья расхода токенов: что именно попало во вход или выход. */
export type TokenShareKind =
  | "tool-results"
  | "source-fragments"
  | "system-prompt"
  | "tool-specs"
  | "step-markup"
  | "user-message"
  | "answer-text"
  | "reasoning"
  | "tool-arguments";

export type TokenShare = {
  kind: TokenShareKind;
  tokens: number;
  note?: string;
};

export type ToolCallStats = {
  name: string;
  calls: number;
  durationMs: number;
  /** Что вернул инструмент: «3 фрагмента», «9 КБ». */
  result: string;
};

/** Сведения о генерации готового ответа. */
export type GenerationInfo = {
  /** Сколько раз модель вызывалась за ответ. */
  iterations: number;
  input: TokenShare[];
  output: TokenShare[];
  tools: ToolCallStats[];
  toolErrors: number;
  /** Этапы по времени: выбор модели, рассуждения, инструменты, генерация. */
  phases: { label: string; durationMs: number }[];
  costRub: number;
  cacheSavingsRub: number;
};

/** Строка изменения: добавлена или удалена. */
export type DiffLine = { sign: "+" | "-"; text: string };

/**
 * Изменение файла, которое ассистент внёс по ходу ответа: документа папки
 * или текста источника. Его можно откатить.
 */
export type FileEdit = {
  id: string;
  target: "folder-document" | "source";
  /** Путь внутри папки или имя источника. */
  path: string;
  added: number;
  removed: number;
  /** Первые строки изменения; остальные свёрнуты. */
  lines: DiffLine[];
  hiddenLines?: number;
};

type AssistantMessageBase = {
  role: "assistant";
  id: string;
  /** Выбор в момент ответа; позже выбор в поле ввода на него не влияет. */
  modelChoice: ModelChoice;
  /** Модель, которая ответила. */
  model: ModelId;
  steps: AnswerStep[];
  blocks: AnswerBlock[];
  hits: SourceHit[];
  /** Файлы, которые ассистент изменил, отвечая. */
  edits?: FileEdit[];
};

export type AssistantMessage = AssistantMessageBase &
  (
    | {
        status: "done";
        completedAt: string;
        generation: GenerationInfo;
        /** Что спросить дальше: не больше пяти вместе с сохранением. */
        followUps: string[];
        /** Имя файла, если ответ можно сохранить как источник. */
        savableAs?: string;
      }
    | {
        status: "streaming";
        /** Пока ответ пишется, известен только вход. */
        inputTokens: number;
      }
  );

/** Готовый ответ: со сведениями о генерации. */
export type FinishedAnswer = Extract<AssistantMessage, { status: "done" }>;

/** Фрагмент документа, отправленный в чат вместе с вопросом. */
export type QuotedFragment = { path: string; text: string };

export type UserMessage = {
  role: "user";
  id: string;
  text: string;
  quote?: QuotedFragment;
};

export type ChatMessage = UserMessage | AssistantMessage;

export type ChatTranscript = {
  chatId: string;
  presetId: string;
  sources: SourceSelection;
  /** Источники библиотеки, прикреплённые ко всему чату. */
  attachedSourceIds: string[];
  messages: ChatMessage[];
};
