import type { ModelChoice } from "@/features/models/catalog";
import type { AvatarColor } from "@/lib/avatar";

export type Position = { x: number; y: number };

/** Строка «ключ — значение» в настройках узла, которые пока только читаются. */
export type SettingRow = {
  label: string;
  value: string;
  monospace?: boolean;
};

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
  model: ModelChoice;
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
  initial: string;
  avatar: AvatarColor;
  runFolder: { id: string; name: string };
  stages: Stage[];
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type GraphRunStats = {
  total: number;
  /** Запуски, которые ждут решения человека. */
  waiting: number;
};

/** Граф в списке «Мои агенты». */
export type GraphSummary = Pick<Graph, "id" | "name" | "initial" | "avatar"> & {
  agentCount: number;
  hiltCount: number;
  runs: GraphRunStats;
};
