import type { HomeRun, NamedGraph } from "@/features/home/model";

const COURSEWORK_RUN_ID = "coursework-standard";

/** Имена запусков, которые ещё видны на главной после удаления редактора графа. */
export const HOME_RUN_GRAPHS: NamedGraph[] = [
  { id: COURSEWORK_RUN_ID, name: "Курсовая работа (стандарт)" },
];

/** Прогресс запусков, на которые ссылаются чаты в дереве папок. */
export const HOME_RUNS: HomeRun[] = [
  {
    chatId: "coursework-standard-live",
    graphId: COURSEWORK_RUN_ID,
    progress: 60,
    stepLabel: "шаг 3 из 5",
  },
  {
    chatId: "coursework-plan-wait",
    graphId: COURSEWORK_RUN_ID,
    progress: 20,
  },
];
