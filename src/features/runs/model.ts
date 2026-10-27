import type { ModelChoice } from "@/features/models/catalog";
import type { AvatarColor } from "@/lib/avatar";

/**
 * Агент, которого оркестратор вызывает в чате запуска: узел графа или агент
 * из библиотеки. Падежи нужны репликам оркестратора: «передал Методологу»,
 * «вопрос Методолога».
 */
export type RunAgent = {
  id: string;
  name: string;
  genitive: string;
  dative: string;
  initial: string;
  avatar: AvatarColor;
  /** Основа имени в нижнем регистре: по ней оркестратор узнаёт агента в сообщении. */
  stem: string;
};

/** Действие в ходе работы агента: рассуждение или вызов инструмента. */
export type TraceEntry = {
  /** «думает», «ask_user», «hand_off» или имя инструмента. */
  title: string;
  detail: string;
  /** Длительность; у передачи результата — «—», у ответа на вопрос — «ответ». */
  duration: string;
};

export type StepFile = {
  name: string;
  change: "created" | "modified";
  /** Что изменилось: «3 раздела, 9 стр.». */
  summary: string;
};

/** Вопрос агента пользователю (ask_user). Ответить может только человек. */
export type AgentQuestion = {
  text: string;
  /** Готовые варианты ответа; можно ответить и своими словами. */
  options: string[];
};

export type StepStats = {
  minutes: number;
  tokens: number;
  costRub: number;
};

/**
 * Шаг запуска: один вызов агента оркестратором. Шаг графа стоит на узле;
 * у шага вне графа узла нет. Повтор узла — доработка после HILT или повтор
 * по плану оркестратора.
 */
export type RunStep = {
  id: string;
  agentId: string;
  nodeId?: string;
  repeat?: "rework" | "rerun";
  /** Задача, которую агенту поставил оркестратор. */
  task: string;
  inputs: string[];
  /** Весь ход работы; пока шаг идёт, видна его часть. */
  trace: TraceEntry[];
  /** Номер действия, которое выполняется, пока шаг не готов; по умолчанию последнее. */
  liveAt?: number;
  /** Что агент делает сейчас: строка под карточкой шага. */
  activity: string;
  /**
   * Итог агента. Если агент задаёт вопрос, «{answer}» заменяется ответом
   * пользователя.
   */
  summary?: string;
  files?: StepFile[];
  question?: AgentQuestion;
  /** Итоги готового шага. */
  stats?: StepStats;
  /** Сколько минут шаг уже идёт к открытию чата. */
  elapsedMinutes?: number;
  /** Когда шаг закончился, если это было до открытия чата. */
  completedAt?: string;
  /** Демо: через сколько миллисекунд шаг закончится. Без него шаг идёт до конца показа. */
  demoDurationMs?: number;
};

/** Строка плана оркестратора: готовый текст, запрос пользователя или «что потом». */
export type PlanRowTemplate =
  | { label: string; value: string }
  | { label: string; from: "request"; note?: string }
  | { label: string; from: "continuation" };

/**
 * Всё, чего нет в ходе графа, оркестратор сначала показывает планом:
 * вызов агента вне графа или повтор этапов графа.
 */
export type PlanTemplate = {
  id: string;
  /** Основы слов, по которым узнаётся запрос; пустой список подходит к любому. */
  keywords: string[];
  scope: "off-graph" | "graph";
  /** Шаги плана по порядку: следующий начинается, когда закончил предыдущий. */
  stepIds: string[];
  rows: PlanRowTemplate[];
};

export type PlanRow = { label: string; value: string };

/** Событие ленты чата запуска. */
export type FeedEvent =
  | { kind: "user"; id: string; text: string; files?: string[] }
  | {
      kind: "orchestrator";
      id: string;
      text: string;
      /** Время сообщения; у сообщения, написанного сейчас, его нет. */
      at?: string;
      files?: string[];
      /** Итоги запуска к этому сообщению. */
      totals?: StepStats;
    }
  /** Короткая строка оркестратора о ходе графа. */
  | { kind: "line"; id: string; text: string }
  /** Системная отметка поперёк ленты. */
  | { kind: "notice"; id: string; text: string }
  /** Шаг агента или параллельный этап из нескольких шагов. */
  | { kind: "steps"; id: string; stepIds: string[] }
  | { kind: "hilt"; id: string; visitId: string }
  | { kind: "question"; id: string; stepId: string }
  | { kind: "plan"; id: string; planId: string }
  /** Оркестратор спрашивает, не ответ ли это на HILT. */
  | { kind: "confirm"; id: string; confirmId: string }
  | { kind: "follow-ups"; id: string; questions: string[] };

export type StepStatus = "running" | "asking" | "stopped" | "done";

/** Шаг, начатый в этом чате. */
export type StepRun = {
  status: StepStatus;
  /** Колонка маршрута, на которой стоял граф, когда шаг начался. */
  column: number;
  /** Минута запуска, когда шаг начался. */
  startedAt: number;
  answer?: string;
};

/** Остановка графа на HILT: при доработке HILT проходится снова. */
export type HiltVisit = {
  nodeId: string;
  decision?: { routeIndex: number; note: string };
};

export type PlanStatus =
  "proposed" | "running" | "done" | "edited" | "cancelled";

export type Plan = {
  templateId: string;
  /** Сообщение пользователя, из которого вырос план. */
  message: string;
  rows: PlanRow[];
  status: PlanStatus;
};

export type ConfirmStatus = "proposed" | "accepted" | "declined";

export type Confirm = {
  visitId: string;
  /** Указание из того же сообщения: получит следующий агент. */
  note: string;
  status: ConfirmStatus;
};

/** Состояние запуска: что начато, что ждёт, что сказано в ленте. */
export type RunState = {
  feed: FeedEvent[];
  steps: Record<string, StepRun>;
  /** Указания пользователя агентам; бывают и у шагов, которые ещё не начались. */
  notes: Record<string, string[]>;
  visits: Record<string, HiltVisit>;
  plans: Record<string, Plan>;
  confirms: Record<string, Confirm>;
  /** Шаги в порядке завершения в этом чате. */
  completed: string[];
  /** Колонка маршрута, на которой стоит граф. */
  position: number;
  /** Сколько минут идёт запуск. */
  clock: number;
  paused: boolean;
  stopped: boolean;
  /** Счётчик для id новых событий ленты. */
  sequence: number;
};

/** Право оркестратора из настроек графа. */
export type OrchestratorRight = {
  label: string;
  value: string;
  /** Правило, которое нельзя изменить. */
  locked?: boolean;
};

/** Чат, начатый с графа: его ведёт оркестратор. */
export type RunChat = {
  chatId: string;
  graph: { id: string; version: number };
  orchestrator: { model: ModelChoice; rights: OrchestratorRight[] };
  budgetRub: number;
  /** Агенты графа и вызванные вне графа. */
  agents: RunAgent[];
  steps: RunStep[];
  plans: PlanTemplate[];
  /**
   * Подписи на карте запуска: по id шага, затем по id узла. Без подписи
   * под агентом стоит его роль.
   */
  captions: Record<string, string>;
  /** Что оркестратор пишет в карточке HILT: по id узла HILT. */
  briefs: Record<string, string>;
  /** Файл, который граф кладёт в выход. */
  output: string;
  /** Файлы, которые пользователь положил в папку для запуска. */
  userFiles: { name: string; at: string }[];
  /** Когда граф пройден, если он пройден. */
  finishedAt?: string;
  /** Черновик, сохранённый в поле ввода. */
  draft?: string;
  /** Состояние к открытию чата. */
  state: Pick<
    RunState,
    "feed" | "position" | "clock" | "completed" | "visits"
  > & {
    steps: Record<string, Pick<StepRun, "status" | "answer">>;
  };
};
