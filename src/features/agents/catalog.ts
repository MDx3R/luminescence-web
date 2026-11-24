import {
  AGENT_CATEGORIES,
  type Agent,
  type AgentFilter,
  type FolderPlacement,
  type KnowledgeItem,
  LOCKED_FOLDER_KNOWLEDGE,
  type Permissions,
  DEFAULT_PERMISSIONS,
} from "@/features/agents/model";

export type UpdateChange = {
  key: string;
  title: string;
  what: string;
  from?: string;
  to?: string;
  conflict?: boolean;
  defaultOn: boolean;
  diff?: { kind: "same" | "add" | "del"; text: string }[];
};

export const UPDATE_NOTE = {
  by: "Luminescence · 3 нояб.",
  text: "Выводы теперь сверяются с задачами из введения. Агент может создавать документы, но сначала спросит. Приложены требования к ВКР.",
};

export const UPDATED_SUPERVISOR_INSTRUCTION = [
  "Ты — научный руководитель студента. Помогай довести работу до защиты, а не пиши её за студента.",
  "",
  "Сначала сверь выводы с задачами из введения: у каждой задачи — свой вывод. Если вывода нет, назови задачу.",
  "Замечания давай по пунктам и с приоритетом.",
].join("\n");

export const UPDATE_CHANGES: UpdateChange[] = [
  {
    key: "instr",
    title: "Инструкция",
    what: "",
    conflict: true,
    defaultOn: true,
    diff: [
      {
        kind: "same",
        text: "Ты — научный руководитель студента. Помогай довести работу до защиты, а не пиши её за студента.",
      },
      {
        kind: "del",
        text: "Сначала оцени структуру: тема, цель, задачи и выводы должны совпадать.",
      },
      {
        kind: "add",
        text: "Сначала сверь выводы с задачами из введения: у каждой задачи — свой вывод. Если вывода нет, назови задачу.",
      },
      {
        kind: "same",
        text: "Замечания давай по пунктам и с приоритетом.",
      },
    ],
  },
  {
    key: "perm",
    title: "Права",
    what: "Новое право «Создание документов»",
    from: "Нельзя",
    to: "Спросит",
    defaultOn: true,
  },
  {
    key: "model",
    title: "Модель",
    what: "Глубина рассуждений",
    from: "Средняя",
    to: "Гибкая",
    defaultOn: true,
  },
  {
    key: "know",
    title: "Знания",
    what: "Автор приложил область «Требования к ВКР»",
    from: "нет",
    to: "4 док.",
    defaultOn: true,
  },
  {
    key: "desc",
    title: "Описание",
    what: "«Ведёт курсовую или ВКР целиком и зовёт нужных агентов»",
    defaultOn: true,
  },
];

export function mineAgents(agents: readonly Agent[]): Agent[] {
  return agents.filter((agent) => agent.inMine);
}

export function agentsInFolder(
  agents: readonly Agent[],
  folderId: string
): Agent[] {
  return agents.filter((agent) => agent.folderIds.includes(folderId));
}

export function filterMineAgents(
  agents: readonly Agent[],
  filter: AgentFilter,
  query: string
): Agent[] {
  const needle = query.trim().toLowerCase();
  return mineAgents(agents).filter((agent) => {
    if (filter === "own" && agent.origin !== "own") return false;
    if (filter === "library" && agent.origin !== "library") return false;
    if (!needle) return true;
    return (
      agent.name.toLowerCase().includes(needle) ||
      agent.role.toLowerCase().includes(needle)
    );
  });
}

/** Категории без агентов не показываем, порядок — как в системном списке. */
export function groupByCategory(
  agents: readonly Agent[]
): { category: string; agents: Agent[] }[] {
  const buckets = new Map<string, Agent[]>();
  for (const agent of agents) {
    const list = buckets.get(agent.category) ?? [];
    list.push(agent);
    buckets.set(agent.category, list);
  }
  return [...buckets.entries()]
    .sort((left, right) => categoryOrder(left[0]) - categoryOrder(right[0]))
    .map(([category, grouped]) => ({ category, agents: grouped }));
}

function categoryOrder(category: string): number {
  const index = AGENT_CATEGORIES.indexOf(
    category as (typeof AGENT_CATEGORIES)[number]
  );
  return index === -1 ? AGENT_CATEGORIES.length : index;
}

export function hasLibraryUpdate(agent: Agent): boolean {
  return (
    agent.origin === "library" &&
    agent.libVersion !== undefined &&
    agent.libVersion > agent.version &&
    !agent.updateDismissed
  );
}

export function canCreateAgent(name: string): boolean {
  return name.trim().length > 0;
}

/** Черновик инструкции без модели: описание человека становится абзацем. */
export function instructionFromRole(name: string, role: string): string {
  const who = name.trim() || "агент";
  const what = role.trim().replace(/\.+$/, "");
  if (!what) return "";
  return `Ты — ${who}. ${what}.\n\nОтвечай по делу, опирайся на документы папки и не придумывай источники.`;
}

export function improveInstruction(instruction: string): string {
  const addition = "Пиши короче черновика и отделяй главное от оформления.";
  if (instruction.includes(addition)) return instruction;
  return `${instruction.trim()}\n\n${addition}`;
}

export function copyName(name: string, taken: readonly string[]): string {
  const base = `${name} (копия)`;
  if (!taken.includes(base)) return base;
  let index = 2;
  while (taken.includes(`${base} ${index}`)) index += 1;
  return `${base} ${index}`;
}

export function knowledgeSummary(items: readonly KnowledgeItem[]): string {
  const extra = items
    .filter((item) => !item.locked)
    .reduce((sum, item) => sum + item.count, 0);
  return `папка + ${extra} док.`;
}

export function defaultUpdatePick(edited: boolean): Record<string, boolean> {
  return Object.fromEntries(
    UPDATE_CHANGES.map((change) => [
      change.key,
      change.conflict ? !edited : change.defaultOn,
    ])
  );
}

export function chosenUpdateCount(pick: Record<string, boolean>): number {
  return UPDATE_CHANGES.filter((change) => pick[change.key]).length;
}

export function applyLibraryUpdate(
  agent: Agent,
  pick: Record<string, boolean>
): Agent {
  const nextVersion = agent.libVersion ?? agent.version;
  let knowledge = agent.knowledge;
  if (
    pick.know &&
    !knowledge.some((item) => item.id === "thesis-requirements")
  ) {
    knowledge = [
      ...knowledge,
      { id: "thesis-requirements", label: "Требования к ВКР", count: 4 },
    ];
  }
  const permissions: Permissions = pick.perm
    ? { ...agent.permissions, create: "ask" }
    : agent.permissions;
  return {
    ...agent,
    version: nextVersion,
    updateDismissed: true,
    instruction: pick.instr
      ? UPDATED_SUPERVISOR_INSTRUCTION
      : agent.instruction,
    instructionEdited: pick.instr ? false : agent.instructionEdited,
    depth: pick.model ? "flex" : agent.depth,
    role: pick.desc
      ? "Ведёт курсовую или ВКР целиком и зовёт нужных агентов"
      : agent.role,
    knowledge,
    permissions,
  };
}

export type NewAgentInput = {
  id?: string;
  name: string;
  role: string;
  category: string;
  hue: number;
  glyph: Agent["glyph"];
  mark?: Agent["mark"];
  letters?: string;
  emoji?: string;
  compose: boolean;
  basis: Agent | null;
  folderId: string | null;
  fromLabel: string;
};

export function buildAgent(input: NewAgentInput): Agent {
  const name = input.name.trim();
  const role = input.role.trim();
  const basis = input.basis;
  const instruction = input.compose
    ? instructionFromRole(name, role)
    : (basis?.instruction ?? "");
  const placement: FolderPlacement[] = input.folderId
    ? [{ folderId: input.folderId, role: "Агент папки", memories: [] }]
    : [];
  return {
    id: input.id ?? `agent-${Math.random().toString(36).slice(2, 8)}`,
    name,
    role,
    glyph: input.glyph,
    hue: input.hue,
    mark: input.mark,
    letters: input.letters,
    emoji: input.emoji,
    category: input.category,
    origin: "own",
    from: input.fromLabel,
    instruction,
    auto: basis?.auto ?? true,
    depth: basis?.depth ?? "flex",
    history: basis?.history ?? "compress",
    temperature: basis?.temperature ?? 0.4,
    topP: basis?.topP ?? 0.9,
    topK: basis?.topK ?? 40,
    maxTokens: basis?.maxTokens ?? 4096,
    seed: basis?.seed ?? null,
    repeatPenalty: basis?.repeatPenalty ?? 0,
    memoryEnabled: true,
    knowledge: [
      LOCKED_FOLDER_KNOWLEDGE,
      ...(basis?.knowledge.filter((item) => !item.locked) ?? []),
    ],
    permissions: basis?.permissions ?? { ...DEFAULT_PERMISSIONS },
    version: 1,
    inMine: input.folderId === null,
    folderIds: input.folderId ? [input.folderId] : [],
    placements: placement,
    publication: null,
  };
}

/** Сохранённая версия новее снимка, который уже лежит в библиотеке. */
export function hasUnpublishedEdits(agent: Agent): boolean {
  const published = agent.publication?.version;
  if (published === undefined) return false;
  return agent.version > published;
}

/** Сравнение без версии: кнопка «Сохранить» смотрит только на правки. */
export function contentSignature(agent: Agent): string {
  const { version, updateDismissed, ...content } = agent;
  void version;
  void updateDismissed;
  return JSON.stringify(content);
}

export function withSavedVersion(agent: Agent): Agent {
  return { ...agent, version: agent.version + 1 };
}
