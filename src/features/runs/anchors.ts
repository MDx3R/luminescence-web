import type { RunState } from "@/features/runs/model";

/** Место в ленте, к которому можно перейти: событие или карточка шага. */
export type FeedAnchor = `event:${string}` | `step:${string}`;

export function eventAnchor(eventId: string): FeedAnchor {
  return `event:${eventId}`;
}

export function stepAnchor(stepId: string): FeedAnchor {
  return `step:${stepId}`;
}

/** id элемента ленты в DOM. */
export function anchorElementId(anchor: FeedAnchor): string {
  return `run-${anchor.replace(":", "-")}`;
}

/** Куда ведёт узел карты или строка списка: история агента или лента. */
export type RunTarget =
  { kind: "history"; stepId: string } | { kind: "feed"; anchor: FeedAnchor };

/** Карточка остановки на HILT в ленте; у HILT до открытия чата её нет. */
export function hiltAnchor(
  state: RunState,
  visitId: string
): FeedAnchor | null {
  const event = state.feed.find(
    (candidate) => candidate.kind === "hilt" && candidate.visitId === visitId
  );
  return event ? eventAnchor(event.id) : null;
}

/** Карточка шага есть в ленте, если шаг показан сам или в параллельном этапе. */
export function hasStepCard(state: RunState, stepId: string): boolean {
  return state.feed.some(
    (event) => event.kind === "steps" && event.stepIds.includes(stepId)
  );
}

/** Сообщение пользователя с задачей: первое в ленте. */
export function taskAnchor(state: RunState): FeedAnchor | null {
  const task = state.feed.find((event) => event.kind === "user");
  return task ? eventAnchor(task.id) : null;
}
