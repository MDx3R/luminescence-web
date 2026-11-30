import type { IconName } from "@/components/icon";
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
  | { kind: "quote"; text: string }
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

/** Как агент подписан в ленте, если это не пресет чата. */
export type PresentedAgent = {
  name: string;
  initial: string;
  icon?: IconName;
  color: string;
  tint: string;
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
  /** Имя и плитка в шапке ответа, если агент не совпадает с пресетом. */
  presentedAs?: PresentedAgent;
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
        /**
         * Реплика уже написана, но агент ждёт решения. Кнопок копирования,
         * повтора и сведений под ней нет.
         */
        awaitingUser?: boolean;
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

/** Один ответ на вопрос агента: вопрос остаётся тихой строкой над текстом. */
export type UserAsk = {
  prompt: string;
  text: string;
  skipped: boolean;
};

export type UserMessage = {
  role: "user";
  id: string;
  text: string;
  quote?: QuotedFragment;
  /** Ответы на вопросы агента. Без них пузырь — обычный текст. */
  asks?: UserAsk[];
};

/** Файл, который агент просит удалить. */
export type ConfirmationFile = { name: string; meta: string };

export type ConfirmationIcon = "web" | "delete";

/** Запрос разрешения: карточка встаёт на место поля ввода. */
export type ActionConfirmation = {
  id: string;
  title: string;
  subtitle?: string;
  /** Подпись главной кнопки: «Разрешить» или «Удалить». */
  allowLabel: string;
  /** Безопасное действие можно разрешить на весь чат. */
  allowAlways: boolean;
  danger: boolean;
  icon: ConfirmationIcon;
  /** Как решение называется в ленте: «Поиск в интернете». */
  label: string;
  files?: ConfirmationFile[];
  /**
   * В данных макета Confirm строка есть, в разметке карточки её нет.
   * Поле хранит текст, карточка его не показывает.
   */
  note?: string;
};

export type ConfirmationKind = "allow" | "always" | "reject" | "words";

/** Решение человека по одному запросу. Остаётся в ленте. */
export type ConfirmationDecision = {
  confirmationId: string;
  kind: ConfirmationKind;
  line: string;
  words?: string;
};

export type AgentQuestionOption = {
  label: string;
  subtitle?: string;
  recommended?: boolean;
};

/** Вопрос агента с вариантами. Несколько вопросов идут по одному. */
export type AgentQuestion = {
  id: string;
  prompt: string;
  multi: boolean;
  options: AgentQuestionOption[];
  /** Уже отмеченные варианты, если выбрать можно несколько. */
  initialPicks?: number[];
};

export type ChatMessage = UserMessage | AssistantMessage;

/** Кто сейчас работает над чатом: полоса над полем ввода. */
export type ComposerWorker = {
  name: string;
  task: string;
  initial: string;
};

/** Свёрнутые правки над полем. Подпись на артборде — «2 файла». */
export type ComposerEdits = {
  label: string;
};

export type ChatTranscript = {
  chatId: string;
  presetId: string;
  sources: SourceSelection;
  /** Источники библиотеки, прикреплённые ко всему чату. */
  attachedSourceIds: string[];
  /** Полоса «сейчас работают» над текстом поля. */
  composerWorker?: ComposerWorker;
  /** Полоса правок над текстом поля. */
  composerEdits?: ComposerEdits;
  messages: ChatMessage[];
  /** Запросы разрешения по очереди. Пока они есть, поля ввода нет. */
  confirmations?: ActionConfirmation[];
  /** Вопросы агента на месте поля ввода. */
  questions?: AgentQuestion[];
};
