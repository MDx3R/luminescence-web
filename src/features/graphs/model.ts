export type Position = { x: number; y: number };

/** Строка «ключ — значение» в настройках узла, которые пока только читаются. */
export type SettingRow = {
  label: string;
  value: string;
  monospace?: boolean;
};

/** Цвет аватара: основной цвет и светлая подложка под букву. */
export type AvatarColor = { color: string; tint: string };

export const AVATAR_COLORS: readonly AvatarColor[] = [
  { color: "#5B5BD6", tint: "#EEEEFB" },
  { color: "#7C4DDB", tint: "#F2ECFC" },
  { color: "#3D63DD", tint: "#EAF0FC" },
  { color: "#A23FC0", tint: "#F8EDFB" },
  { color: "#4B5BB8", tint: "#EDEFF9" },
  { color: "#0F8A7E", tint: "#E3F3F1" },
];

export type Stage = {
  id: number;
  name: string;
  /** Цвет рамки этапа на холсте. */
  color: string;
  /** Цвет номера этапа: темнее рамки, чтобы читался на светлом фоне. */
  textColor: string;
  /** Этап проходит в обычном чате папки до запуска графа и узлов не имеет. */
  inFolderChat?: boolean;
};

export type AgentNode = {
  kind: "agent";
  id: string;
  position: Position;
  stageId: number;
  presetId: string;
  name: string;
  role: string;
  initial: string;
  avatar: AvatarColor;
  model: string;
  temperature: number;
  interactive: boolean;
  /** Поля, изменённые относительно пресета. */
  presetOverrides: string[];
};

export type HiltRoute = {
  label: string;
  target: string;
  kind: "approve" | "rework";
};

export type HiltNode = {
  kind: "hilt";
  id: string;
  position: Position;
  stageId: number;
  name: string;
  instruction: string;
  routes: HiltRoute[];
};

/** Инструмент или группа инструментов (n8n-подузел), подключённые к агенту. */
export type ToolNode = {
  kind: "tool";
  id: string;
  position: Position;
  agentId: string;
  variant: "tool" | "group";
  name: string;
  /** Ошибка конфигурации: блокирует запуск графа. */
  issue?: string;
  settings: SettingRow[];
};

export type TerminalNode = {
  kind: "input" | "output";
  id: string;
  position: Position;
  settings: SettingRow[];
};

export type GraphNode = AgentNode | HiltNode | ToolNode | TerminalNode;

export type GraphEdge =
  | {
      kind: "handoff";
      id: string;
      source: string;
      target: string;
      label?: string;
    }
  | {
      kind: "rework";
      id: string;
      source: string;
      target: string;
      label: string;
      /** Насколько дуга поднимается над верхним из концов, px. */
      arcHeight: number;
    };

export type Graph = {
  id: string;
  name: string;
  runFolder: { id: string; name: string };
  stages: Stage[];
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type GraphSummary = {
  id: string;
  name: string;
  initial: string;
  avatar: AvatarColor;
  agentCount: number;
  hiltCount: number;
  runCount: number;
  /** Запуски, которые ждут решения человека. */
  waitingRuns: number;
};
