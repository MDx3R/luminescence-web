import { type RunContext, findStep, stepAgent } from "@/features/runs/context";
import type { RunState, StepStats } from "@/features/runs/model";
import { columnOf } from "@/features/runs/route";

/** Итоги запуска к этому моменту: время по часам запуска, токены и стоимость готовых шагов. */
export function runTotals(context: RunContext, state: RunState): StepStats {
  let tokens = 0;
  let costRub = 0;
  for (const [stepId, run] of Object.entries(state.steps)) {
    const stats = findStep(context, stepId).stats;
    if (run.status !== "done" || !stats) continue;
    tokens += stats.tokens;
    costRub += stats.costRub;
  }
  return { minutes: state.clock, tokens, costRub };
}

/** Файл запуска: кто его создавал и менял и когда в последний раз. */
export type RunFile = {
  name: string;
  /** «вы; Аналитик литературы · изменён». */
  authors: string;
  /** Время последнего изменения; null — изменён сейчас, в этом чате. */
  at: string | null;
};

const CHANGE_LABEL = { created: "создан", modified: "изменён" } as const;

/**
 * Файлы, которые пользователь положил в папку для запуска, и файлы
 * готовых шагов. Свежие изменения сверху.
 */
export function listRunFiles(context: RunContext, state: RunState): RunFile[] {
  const files = new Map<string, { authors: string[]; at: string | null }>();
  const touch = (name: string, author: string, at: string | null) => {
    const file = files.get(name);
    if (file) {
      file.authors.push(author);
      file.at = at;
    } else {
      files.set(name, { authors: [author], at });
    }
  };

  for (const file of context.chat.userFiles) touch(file.name, "вы", file.at);
  for (const stepId of state.completed) {
    const step = findStep(context, stepId);
    const who = step.nodeId
      ? stepAgent(context, stepId).name
      : `${stepAgent(context, stepId).name}, вне графа`;
    for (const file of step.files ?? []) {
      touch(
        file.name,
        `${who} · ${CHANGE_LABEL[file.change]}`,
        step.completedAt ?? null
      );
    }
  }

  return [...files.entries()]
    .map(([name, file]) => ({
      name,
      authors: file.authors.join("; "),
      at: file.at,
    }))
    .toSorted((a, b) => recency(b.at) - recency(a.at));
}

function recency(at: string | null): number {
  return at === null ? Number.POSITIVE_INFINITY : Date.parse(at);
}

/**
 * Файлы, которые агенты создали к HILT: их пользователь проверяет перед
 * решением. Сначала файлы графа по ходу маршрута, затем файлы шагов вне
 * графа; в колонке — по порядку, в котором агенты заканчивали.
 */
export function createdFiles(context: RunContext, state: RunState): string[] {
  const names = state.completed
    .toSorted((a, b) => routeOrder(context, a) - routeOrder(context, b))
    .flatMap((stepId) =>
      (findStep(context, stepId).files ?? [])
        .filter((file) => file.change === "created")
        .map((file) => file.name)
    );
  return [...new Set(names)];
}

function routeOrder(context: RunContext, stepId: string): number {
  const { nodeId } = findStep(context, stepId);
  return nodeId ? columnOf(context.columns, nodeId) : context.columns.length;
}
