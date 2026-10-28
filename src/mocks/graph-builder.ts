import { NODE_SIZE } from "@/features/graph-editor/model/layout";
import type {
  AgentNode,
  Graph,
  GraphEdge,
  GraphNode,
  GraphSettings,
  GraphVersion,
  HiltNode,
  OrchestratorSettings,
  SettingRow,
  Stage,
} from "@/features/graphs/model";
import type { AvatarColor } from "@/lib/avatar";
import { PRESETS } from "@/mocks/presets";

/** Линия центров узлов цепочки, если параллельных агентов нет. */
const BASE_AXIS_Y = 230;
const START_X = 16;
const COLUMN_GAP = 80;
/** Шаг по вертикали между агентами, которые работают параллельно. */
const PARALLEL_STEP_Y = 150;

export const INPUT_SETTINGS: SettingRow[] = [
  {
    label: "Задача",
    value: "Текст запроса автора. Всегда есть и всегда обязательна",
  },
  { label: "Входные документы", value: "Можно прикреплять документы папки" },
  { label: "Название запуска", value: "Генерируется по задаче" },
];

export const OUTPUT_SETTINGS: SettingRow[] = [
  {
    label: "Что попадает в выход",
    value: "Файлы, которые агенты передали в выход. Состав решают агенты",
  },
  {
    label: "Шаблон .docx",
    value: "ГОСТ 7.32-2017 (системный), для конвертации .md по запросу",
  },
  {
    label: "Папка сохранения",
    value: "Запуски / название графа / номер запуска",
  },
  { label: "Модель резюме", value: "Auto" },
];

type StepSpec =
  | {
      kind: "agents";
      stageId: number;
      /** Несколько пресетов: агенты работают параллельно. */
      presetIds: string[];
    }
  | {
      kind: "hilt";
      stageId: number;
      id: string;
      name: string;
      instruction: string;
    };

/** Оркестратор, с которым создаётся граф: всё вне графа — после плана. */
export const DEFAULT_ORCHESTRATOR: OrchestratorSettings = {
  model: "auto",
  offGraphAgents: "any",
  route: "after-plan",
  notes: "immediate",
  instructions:
    "Отвечай кратко. Всё, чего нет в графе, сначала показывай планом.",
};

/** Настройки графа: описание и всё, что не задано, — по умолчанию. */
export function graphSettings(
  description: string,
  overrides: Partial<Omit<GraphSettings, "description">> = {}
): GraphSettings {
  return {
    description,
    visibility: "private",
    orchestrator: DEFAULT_ORCHESTRATOR,
    budgetRub: null,
    ...overrides,
  };
}

export type GraphSpec = {
  id: string;
  name: string;
  initial: string;
  avatar: AvatarColor;
  runFolder: Graph["runFolder"];
  stages: Stage[];
  steps: StepSpec[];
  settings: GraphSettings;
  versions: GraphVersion[];
};

function agentFromPreset(
  presetId: string,
  stageId: number,
  x: number,
  centerY: number
): AgentNode {
  const preset = PRESETS.find((candidate) => candidate.id === presetId);
  if (!preset) throw new Error(`Нет пресета ${presetId}`);
  return {
    kind: "agent",
    id: preset.id,
    position: { x, y: centerY - NODE_SIZE.agent.height / 2 },
    stageId,
    presetId: preset.id,
    name: preset.name,
    role: preset.role,
    initial: preset.initial,
    avatar: preset.avatar,
    model: preset.model,
    temperature: preset.config.temperature,
    interactive: false,
    presetOverrides: [],
  };
}

/**
 * Собирает демо-граф из цепочки шагов: агенты (или параллельная группа)
 * и точки HILT по очереди слева направо. HILT одобряет переход к следующему
 * шагу и возвращает на доработку предыдущему агенту.
 */
export function buildGraph(spec: GraphSpec): Graph {
  // Параллельная группа растёт вверх и вниз от оси; ось опускается, чтобы
  // верхний агент стоял там же, где агенты обычной цепочки.
  const widestGroup = Math.max(
    1,
    ...spec.steps.map((step) =>
      step.kind === "agents" ? step.presetIds.length : 1
    )
  );
  const axisY = BASE_AXIS_Y + ((widestGroup - 1) / 2) * PARALLEL_STEP_Y;
  const input: GraphNode = {
    kind: "input",
    id: "input",
    position: { x: START_X, y: axisY - NODE_SIZE.input.height / 2 },
    settings: INPUT_SETTINGS,
  };
  const columns: GraphNode[][] = [[input]];
  let x = START_X + NODE_SIZE.input.width + COLUMN_GAP;

  for (const step of spec.steps) {
    if (step.kind === "agents") {
      const count = step.presetIds.length;
      columns.push(
        step.presetIds.map((presetId, index) =>
          agentFromPreset(
            presetId,
            step.stageId,
            x,
            axisY + (index - (count - 1) / 2) * PARALLEL_STEP_Y
          )
        )
      );
      x += NODE_SIZE.agent.width + COLUMN_GAP;
    } else {
      columns.push([
        {
          kind: "hilt",
          id: step.id,
          position: { x, y: axisY - NODE_SIZE.hilt.height / 2 },
          stageId: step.stageId,
          name: step.name,
          instruction: step.instruction,
          routes: [],
        },
      ]);
      x += NODE_SIZE.hilt.width + COLUMN_GAP;
    }
  }

  columns.push([
    {
      kind: "output",
      id: "output",
      position: { x, y: axisY - NODE_SIZE.output.height / 2 },
      settings: OUTPUT_SETTINGS,
    },
  ]);

  return {
    id: spec.id,
    name: spec.name,
    initial: spec.initial,
    avatar: spec.avatar,
    runFolder: spec.runFolder,
    stages: spec.stages,
    nodes: columns.flatMap((column, index) =>
      column.map((node) =>
        node.kind === "hilt"
          ? withRoutes(node, columns[index - 1], columns[index + 1])
          : node
      )
    ),
    edges: [...handoffEdges(columns), ...reworkEdges(columns)],
    settings: spec.settings,
    versions: spec.versions,
  };
}

/** Каждый узел шага передаёт результат каждому узлу следующего шага. */
function handoffEdges(columns: GraphNode[][]): GraphEdge[] {
  return columns.flatMap((column, index) =>
    column.flatMap((source) =>
      (columns[index + 1] ?? []).map((target): GraphEdge => ({
        kind: "handoff",
        id: `${source.id}→${target.id}`,
        source: source.id,
        target: target.id,
        label: source.kind === "hilt" ? approveLabel(target) : undefined,
      }))
    )
  );
}

/** HILT возвращает на доработку первому агенту предыдущего шага. */
function reworkEdges(columns: GraphNode[][]): GraphEdge[] {
  return columns.flatMap((column, index) => {
    const hilt = column.find((node) => node.kind === "hilt");
    const agent = firstAgent(columns[index - 1]);
    if (!hilt || !agent) return [];
    return [
      {
        kind: "rework",
        id: `${hilt.id}↩${agent.id}`,
        source: hilt.id,
        target: agent.id,
        label: "На доработку",
        arcHeight: 62,
      },
    ];
  });
}

function withRoutes(
  hilt: HiltNode,
  previous: GraphNode[] = [],
  next: GraphNode[] = []
): HiltNode {
  const agent = firstAgent(previous);
  const [nextNode] = next;
  return {
    ...hilt,
    routes: [
      ...(nextNode
        ? [
            {
              label: approveLabel(nextNode),
              target: next.map(nameOf).join(", "),
              kind: "approve" as const,
            },
          ]
        : []),
      ...(agent
        ? [
            {
              label: "На доработку",
              target: agent.name,
              kind: "rework" as const,
            },
          ]
        : []),
    ],
  };
}

function approveLabel(target: GraphNode): string {
  return target.kind === "output" ? "Принять" : "Одобрить";
}

function firstAgent(column: GraphNode[] = []): AgentNode | undefined {
  return column.find((node): node is AgentNode => node.kind === "agent");
}

function nameOf(node: GraphNode): string {
  switch (node.kind) {
    case "agent":
    case "hilt":
    case "tool":
      return node.name;
    case "input":
      return "Вход";
    case "output":
      return "Выход";
  }
}
