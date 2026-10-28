import type {
  EditorEdge,
  EditorNode,
} from "@/features/graph-editor/model/flow";
import type { GraphSettings } from "@/features/graphs/model";
import type { AvatarColor } from "@/lib/avatar";
import { formatCount } from "@/lib/plural";
import { NODE_FORMS } from "@/lib/word-forms";

/** Содержимое версии графа: то, что меняет редактор. */
export type GraphSnapshot = {
  avatar: AvatarColor;
  settings: GraphSettings;
  nodes: EditorNode[];
  edges: EditorEdge[];
};

/** Снимок без выделения на холсте: оно не часть версии. */
export function takeSnapshot(snapshot: GraphSnapshot): GraphSnapshot {
  return {
    avatar: snapshot.avatar,
    settings: snapshot.settings,
    nodes: snapshot.nodes.map((node) => ({ ...node, selected: false })),
    edges: snapshot.edges.map((edge) => ({ ...edge, selected: false })),
  };
}

const NODE_NOUN = {
  agent: { added: "Добавлен агент", removed: "Удалён агент" },
  hilt: { added: "Добавлена проверка", removed: "Удалена проверка" },
  tool: { added: "Подключён инструмент", removed: "Отключён инструмент" },
} as const;

/** Узлы, которые видны в сравнении: вход и выход есть в любой версии. */
type NamedNode = Extract<EditorNode, { type: keyof typeof NODE_NOUN }>;

function isNamedNode(node: EditorNode): node is NamedNode {
  return Object.hasOwn(NODE_NOUN, node.type);
}

function agentChanges(before: NamedNode, after: NamedNode): string[] {
  if (before.type !== "agent" || after.type !== "agent") return [];
  const name = after.data.name;
  return [
    ...(before.data.name !== name
      ? [`Агент «${before.data.name}» переименован в «${name}»`]
      : []),
    ...(before.data.role !== after.data.role
      ? [`Агент «${name}»: изменена роль`]
      : []),
    ...(before.data.stageId !== after.data.stageId
      ? [`Агент «${name}» перенесён на этап ${after.data.stageId}`]
      : []),
    ...(before.data.avatar.color !== after.data.avatar.color
      ? [`Агент «${name}»: изменён цвет`]
      : []),
  ];
}

/** Что изменилось от версии before к after, по строке на изменение. */
export function describeChanges(
  before: GraphSnapshot,
  after: GraphSnapshot
): string[] {
  const beforeNodes = new Map(before.nodes.map((node) => [node.id, node]));
  const afterNodes = new Map(after.nodes.map((node) => [node.id, node]));
  const changes: string[] = [];

  for (const node of after.nodes.filter(isNamedNode)) {
    const previous = beforeNodes.get(node.id);
    if (!previous || !isNamedNode(previous)) {
      changes.push(`${NODE_NOUN[node.type].added} «${node.data.name}»`);
    } else {
      changes.push(...agentChanges(previous, node));
    }
  }
  for (const node of before.nodes.filter(isNamedNode)) {
    if (!afterNodes.has(node.id)) {
      changes.push(`${NODE_NOUN[node.type].removed} «${node.data.name}»`);
    }
  }

  const moved = after.nodes.filter((node) => {
    const previous = beforeNodes.get(node.id);
    return (
      previous &&
      (previous.position.x !== node.position.x ||
        previous.position.y !== node.position.y)
    );
  }).length;
  if (moved > 0) changes.push(`Перемещено: ${formatCount(moved, NODE_FORMS)}`);

  const beforeEdges = new Set(before.edges.map((edge) => edge.id));
  const afterEdges = new Set(after.edges.map((edge) => edge.id));
  const addedEdges = after.edges.filter((edge) => !beforeEdges.has(edge.id));
  const removedEdges = before.edges.filter((edge) => !afterEdges.has(edge.id));
  if (addedEdges.length > 0 || removedEdges.length > 0) {
    changes.push(`Связи: +${addedEdges.length} −${removedEdges.length}`);
  }

  if (before.avatar.color !== after.avatar.color) {
    changes.push("Изменён цвет аватара");
  }
  const settingsBefore = before.settings;
  const settingsAfter = after.settings;
  if (settingsBefore.description !== settingsAfter.description) {
    changes.push("Изменено описание");
  }
  if (settingsBefore.visibility !== settingsAfter.visibility) {
    changes.push(
      settingsAfter.visibility === "shared"
        ? "Граф стал общим"
        : "Граф стал личным"
    );
  }
  if (settingsBefore.budgetRub !== settingsAfter.budgetRub) {
    changes.push("Изменён бюджет запуска");
  }
  // Настройки оркестратора — плоский объект: сравниваются значения, а не ссылки.
  if (
    JSON.stringify(settingsBefore.orchestrator) !==
    JSON.stringify(settingsAfter.orchestrator)
  ) {
    changes.push("Изменены настройки оркестратора");
  }
  return changes;
}
