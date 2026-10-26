import type { OrchestratorRight, RunAgent } from "@/features/runs/model";
import { PRESETS } from "@/mocks/presets";

type Grammar = Pick<RunAgent, "genitive" | "dative" | "stem">;

/** Падежи и основы имён агентов графов «Курсовая работа». */
const GRAMMAR: Record<string, Grammar> = {
  "literature-analyst": {
    genitive: "Аналитика литературы",
    dative: "Аналитику литературы",
    stem: "литератур",
  },
  "practice-analyst": {
    genitive: "Аналитика практик вузов",
    dative: "Аналитику практик вузов",
    stem: "практик",
  },
  "norm-controller": {
    genitive: "Нормоконтролёра",
    dative: "Нормоконтролёру",
    stem: "нормоконтрол",
  },
  methodologist: {
    genitive: "Методолога",
    dative: "Методологу",
    stem: "методолог",
  },
  researcher: {
    genitive: "Исследователя",
    dative: "Исследователю",
    stem: "исследовател",
  },
  "data-analyst": {
    genitive: "Аналитика данных",
    dative: "Аналитику данных",
    stem: "данных",
  },
  writer: { genitive: "Писателя", dative: "Писателю", stem: "писател" },
  reviewer: { genitive: "Рецензента", dative: "Рецензенту", stem: "рецензент" },
};

/** Агент узла графа: имя, буква и цвет — из его пресета, как на холсте. */
export function graphAgent(presetId: string): RunAgent {
  const preset = PRESETS.find((candidate) => candidate.id === presetId);
  const grammar = GRAMMAR[presetId];
  if (!preset || !grammar) throw new Error(`Нет агента ${presetId}`);
  return {
    id: preset.id,
    name: preset.name,
    initial: preset.initial,
    avatar: preset.avatar,
    ...grammar,
  };
}

/** Агент из библиотеки: его нет ни в графе, ни в пресетах пользователя. */
export const SLIDES_DESIGNER: RunAgent = {
  id: "slides-designer",
  name: "Оформитель слайдов",
  genitive: "Оформителя слайдов",
  dative: "Оформителю слайдов",
  initial: "О",
  avatar: { color: "#9D174D", tint: "#FCE7F3" },
  stem: "слайд",
};

/** Права оркестратора из настроек графов «Курсовая работа». */
export const ORCHESTRATOR_RIGHTS: OrchestratorRight[] = [
  {
    label: "HILT",
    value: "решает только человек, изменить нельзя",
    locked: true,
  },
  {
    label: "Агенты вне графа",
    value: "любые из моих и библиотеки, после плана",
  },
  { label: "Маршрут", value: "перезапуск и пропуск этапов, после плана" },
  {
    label: "Указания агентам",
    value: "сразу, работа агентов не прерывается",
  },
];
