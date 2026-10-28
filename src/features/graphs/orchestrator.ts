import type {
  OffGraphAgents,
  OrchestratorPermission,
  OrchestratorSettings,
} from "@/features/graphs/model";

type Choice<Value extends string> = {
  value: Value;
  /** Коротко, в выборе настроек графа: «после плана». */
  label: string;
  /** Полностью, в правах оркестратора в чате запуска. */
  description: string;
};

export const OFF_GRAPH_CHOICES: readonly Choice<OffGraphAgents>[] = [
  {
    value: "any",
    label: "любых · после плана",
    description: "любые из моих и библиотеки, после плана",
  },
  {
    value: "mine",
    label: "только моих · после плана",
    description: "только мои агенты и пресеты, после плана",
  },
  { value: "never", label: "нельзя", description: "не вызывает" },
];

export const ROUTE_CHOICES: readonly Choice<OrchestratorPermission>[] = [
  {
    value: "after-plan",
    label: "после плана",
    description: "перезапуск и пропуск этапов, после плана",
  },
  {
    value: "immediate",
    label: "сразу",
    description: "перезапуск и пропуск этапов, сразу",
  },
  { value: "never", label: "нельзя", description: "только по графу" },
];

export const NOTES_CHOICES: readonly Choice<OrchestratorPermission>[] = [
  {
    value: "immediate",
    label: "сразу",
    description: "сразу, работа агентов не прерывается",
  },
  {
    value: "after-plan",
    label: "после плана",
    description: "после плана, работа агентов не прерывается",
  },
  { value: "never", label: "нельзя", description: "не передаёт" },
];

/** Права оркестратора одной строкой на каждое, как в чате запуска. */
export type OrchestratorRight = {
  label: string;
  value: string;
  /** Правило, которое нельзя изменить. */
  locked?: boolean;
};

function describe<Value extends string>(
  choices: readonly Choice<Value>[],
  value: Value
): string {
  const choice = choices.find((candidate) => candidate.value === value);
  if (!choice) throw new Error(`Нет варианта ${value}`);
  return choice.description;
}

/** Права из настроек графа: с ними оркестратор ведёт каждый запуск. */
export function orchestratorRights(
  settings: OrchestratorSettings
): OrchestratorRight[] {
  return [
    {
      label: "HILT",
      value: "решает только человек, изменить нельзя",
      locked: true,
    },
    {
      label: "Агенты вне графа",
      value: describe(OFF_GRAPH_CHOICES, settings.offGraphAgents),
    },
    { label: "Маршрут", value: describe(ROUTE_CHOICES, settings.route) },
    {
      label: "Указания агентам",
      value: describe(NOTES_CHOICES, settings.notes),
    },
  ];
}
