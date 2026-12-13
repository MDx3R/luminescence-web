import { beforeEach, describe, expect, it } from "vitest";

import {
  createDefaultPermissionPolicy,
  type AgentRecord,
  type LibraryAgentItem,
} from "@/entities/agent";

import {
  collectLibraryCategories,
  collectLibraryTags,
  createUpdateSelectionFromDiff,
  filterLibraryAgents,
  getLinkedFoldersSummary,
  hasAnyUpdateSelected,
  useManageAgentsStore,
} from "./store";

const BASE_MODEL = {
  auto: true,
  modelId: "claude-sonnet-4-6",
  depth: "flex" as const,
  history: "compress" as const,
  temperature: 0.7,
  topP: 0.9,
  maxTokens: 4096,
};

function makeAgent(overrides: Partial<AgentRecord> = {}): AgentRecord {
  return {
    id: "ag-1",
    name: "Научный руководитель",
    description: "Помогает с текстом исследования",
    instruction: "Проверяй структуру и ссылки по ГОСТ.",
    icon: { kind: "letter", letter: "Н", hue: "accent" },
    model: BASE_MODEL,
    permissions: createDefaultPermissionPolicy(),
    kbIds: ["kb-rag"],
    tags: ["гост"],
    scope: { kind: "global", linkedFolderIds: ["f-ml", "f-diploma"] },
    memory: [],
    folderMemory: {
      "f-ml": [
        {
          id: "m1",
          text: "Использовать ГОСТ 7.0.100",
          createdAt: "2026-03-01",
        },
      ],
    },
    createdAt: "2026-03-01T10:00:00Z",
    updatedAt: "2026-03-01T10:00:00Z",
    ...overrides,
  };
}

function makeLibraryItem(
  overrides: Partial<LibraryAgentItem> = {}
): LibraryAgentItem {
  return {
    id: "lib-1",
    name: "Научный руководитель",
    author: "Luminescence",
    official: true,
    category: "Учёба",
    description: "Помогает со структурой и ГОСТом",
    instruction: "Сверяй выводы с введением.",
    icon: { kind: "glyph", glyph: "graduation-cap", hue: "accent" },
    model: BASE_MODEL,
    permissions: createDefaultPermissionPolicy(),
    kbIds: ["kb-rag"],
    tags: ["гост", "учёба"],
    copiesCount: 120,
    publishedAt: "2026-03-10T10:00:00Z",
    version: 3,
    ...overrides,
  };
}

describe("manage-agents store and selectors", () => {
  beforeEach(() => {
    useManageAgentsStore.getState().reset();
  });

  it("opens publish dialog pre-populated with agent KBs and toggles KB ids", () => {
    const agent = makeAgent({ kbIds: ["kb-rag", "kb-gost"] });
    const store = useManageAgentsStore.getState();

    store.openPublishDialog(agent);
    expect(useManageAgentsStore.getState().publishDialog).toMatchObject({
      open: true,
      agentId: "ag-1",
      visibility: "all",
      attachKnowledgeBases: true,
      selectedKbIds: ["kb-rag", "kb-gost"],
    });

    store.togglePublishKbId("kb-rag");
    expect(useManageAgentsStore.getState().publishDialog.selectedKbIds).toEqual(
      ["kb-gost"]
    );

    store.setPublishVisibility("link");
    store.setPublishAttachKnowledgeBases(false);
    expect(useManageAgentsStore.getState().publishDialog).toMatchObject({
      visibility: "link",
      attachKnowledgeBases: false,
    });

    store.closePublishDialog();
    expect(useManageAgentsStore.getState().publishDialog.open).toBe(false);
  });

  it("initializes update dialog selection strictly from available diff fields", () => {
    const diff = {
      version: 4,
      updatedAt: "2026-03-15T10:00:00Z",
      author: "Luminescence",
      note: "Обновлён ГОСТ",
      instruction: {
        before: "Старая",
        after: "Новая",
        badge: "Изменена",
      },
      kbIds: { added: ["kb-new"], removed: [] },
    };

    const selection = createUpdateSelectionFromDiff(diff);
    expect(selection).toEqual({
      instruction: true,
      permissions: false,
      model: false,
      kbIds: true,
      description: false,
    });
    expect(hasAnyUpdateSelected(selection)).toBe(true);

    const agent = makeAgent({ pendingUpdate: diff });
    useManageAgentsStore.getState().openUpdateDialog(agent);
    useManageAgentsStore.getState().toggleUpdateField("instruction");
    useManageAgentsStore.getState().toggleUpdateField("kbIds");

    expect(
      hasAnyUpdateSelected(
        useManageAgentsStore.getState().updateDialog.selection
      )
    ).toBe(false);
  });

  it("filters and sorts library catalog by query, category, and flat tag", () => {
    const items = [
      makeLibraryItem({
        id: "lib-1",
        name: "Редактор ГОСТ",
        category: "Учёба",
        tags: ["гост"],
        copiesCount: 40,
        publishedAt: "2026-03-01",
      }),
      makeLibraryItem({
        id: "lib-2",
        name: "Аналитик данных",
        category: "Аналитика",
        tags: ["python", "данные"],
        copiesCount: 95,
        publishedAt: "2026-03-12",
      }),
      makeLibraryItem({
        id: "lib-3",
        name: "Конспект лекций",
        description: "Делает краткий конспект лекций",
        category: "Учёба",
        tags: ["учёба"],
        copiesCount: 150,
        publishedAt: "2026-03-05",
      }),
    ];

    expect(
      filterLibraryAgents(items, { sort: "pop" }).map((item) => item.id)
    ).toEqual(["lib-3", "lib-2", "lib-1"]);

    expect(
      filterLibraryAgents(items, { sort: "new" }).map((item) => item.id)
    ).toEqual(["lib-2", "lib-3", "lib-1"]);

    expect(
      filterLibraryAgents(items, { category: "Учёба", query: "гост" }).map(
        (item) => item.id
      )
    ).toEqual(["lib-1"]);

    expect(
      filterLibraryAgents(items, { tag: "python" }).map((item) => item.id)
    ).toEqual(["lib-2"]);

    expect(collectLibraryCategories(items)).toEqual([
      { name: "Все", count: 3 },
      { name: "Учёба", count: 2 },
      { name: "Аналитика", count: 1 },
    ]);
    expect(collectLibraryTags(items)).toEqual([
      "гост",
      "данные",
      "учёба",
      "python",
    ]);
  });

  it("summarizes linked folders and per-folder memory counts", () => {
    const globalAgent = makeAgent();
    const summary = getLinkedFoldersSummary(globalAgent, {
      "f-ml": { id: "f-ml", name: "ML-курсовая" },
      "f-diploma": { id: "f-diploma", name: "Диплом" },
    });

    expect(summary).toEqual([
      { folderId: "f-ml", folderName: "ML-курсовая", memoryCount: 1 },
      { folderId: "f-diploma", folderName: "Диплом", memoryCount: 0 },
    ]);

    const localAgent = makeAgent({
      scope: { kind: "local", folderId: "f-ml" },
      memory: [
        { id: "m1", text: "Запись 1", createdAt: "2026-03-01" },
        { id: "m2", text: "Запись 2", createdAt: "2026-03-02" },
      ],
    });
    expect(
      getLinkedFoldersSummary(localAgent, {
        "f-ml": { id: "f-ml", name: "ML-курсовая" },
      })
    ).toEqual([
      { folderId: "f-ml", folderName: "ML-курсовая", memoryCount: 2 },
    ]);
  });
});
