import { beforeEach, describe, expect, it } from "vitest";

import {
  type AgentRecord,
  createDefaultPermissionPolicy,
} from "@/entities/agent";
import type { ChatSummary } from "@/entities/chat";
import type { DocumentSummary } from "@/entities/document";
import type { FolderNode } from "@/entities/folder";
import type { KnowledgeBase, Source } from "@/entities/source";

import { buildCommandPaletteSections, flattenPaletteEntries } from "./search";
import { useCommandPaletteStore } from "./store";

const folders: FolderNode[] = [
  { kind: "folder", id: "f-ml", name: "ML-курсовая", entries: [] },
  { kind: "folder", id: "f-gost", name: "Оформление ГОСТ", entries: [] },
];

const chats: ChatSummary[] = [
  {
    id: "c-1",
    title: "Обзор источников",
    folderId: "f-ml",
    agentId: "a-1",
    status: "idle",
    updatedAt: "2026-04-16T10:00:00Z",
    messageCount: 4,
  },
  {
    id: "c-2",
    title: "Перевод аннотации",
    folderId: null,
    agentId: "a-1",
    status: "idle",
    updatedAt: "2026-04-16T11:00:00Z",
    messageCount: 2,
  },
];

const documents: DocumentSummary[] = [
  {
    id: "d-1",
    folderId: "f-ml",
    title: "Глава 1. Обзор литературы.md",
    path: "Глава 1. Обзор литературы.md",
    updatedAt: "2026-04-16T10:00:00Z",
    pendingEditsCount: 0,
    unreadCommentsCount: 0,
  },
];

const knowledgeBases: KnowledgeBase[] = [
  {
    id: "kb-1",
    name: "Курсовая по RAG",
    folderIds: ["f-ml"],
    createdAt: "2026-04-01T10:00:00Z",
    updatedAt: "2026-04-16T10:00:00Z",
  },
];

const sources: Source[] = [
  {
    id: "s-1",
    name: "Lewis et al. RAG.pdf",
    kind: "file",
    ext: "PDF",
    meta: "PDF · 1,2 МБ",
    status: "ready",
    version: 1,
    kbIds: ["kb-1"],
    tags: ["rag"],
    previewText: "",
    sections: [],
    createdAt: "2026-04-01T10:00:00Z",
    updatedAt: "2026-04-16T10:00:00Z",
  },
];

const agents: AgentRecord[] = [
  {
    id: "a-1",
    name: "Аналитик литературы",
    description: "Разбирает статьи",
    instruction: "",
    icon: { kind: "letter", letter: "А", hue: "accent" },
    model: {
      auto: true,
      modelId: "m-1",
      depth: "mid",
      history: "compress",
      temperature: 0.4,
      topP: 0.9,
      maxTokens: 4096,
    },
    permissions: createDefaultPermissionPolicy(),
    kbIds: ["kb-1"],
    tags: [],
    scope: { kind: "global", linkedFolderIds: ["f-ml"] },
    memory: [],
    folderMemory: {},
    createdAt: "2026-04-01T10:00:00Z",
    updatedAt: "2026-04-16T10:00:00Z",
  },
];

describe("buildCommandPaletteSections", () => {
  it("filters across chats, documents, folders, sources, KBs, and agents", () => {
    const sections = buildCommandPaletteSections({
      query: "RAG",
      folders,
      chats,
      documents,
      sources,
      knowledgeBases,
      agents,
    });

    const flat = flattenPaletteEntries(sections);
    expect(flat.map((item) => item.id)).toEqual(["kb:kb-1", "source:s-1"]);
  });

  it("restricts chats, documents, KBs, and agents when folder scope is active", () => {
    const sections = buildCommandPaletteSections({
      query: "",
      scopeFolderId: "f-ml",
      folders,
      chats,
      documents,
      sources,
      knowledgeBases,
      agents,
    });

    const ids = flattenPaletteEntries(sections).map((item) => item.id);
    expect(ids).toContain("chat:c-1");
    expect(ids).not.toContain("chat:c-2");
    expect(ids).toContain("doc:d-1");
    expect(ids).not.toContain("folder:f-ml");
  });

  it("returns empty list when nothing matches", () => {
    const sections = buildCommandPaletteSections({
      query: "несуществующий-запрос-123",
      folders,
      chats,
      documents,
      sources,
      knowledgeBases,
      agents,
    });

    expect(sections).toEqual([]);
  });
});

describe("useCommandPaletteStore", () => {
  beforeEach(() => {
    useCommandPaletteStore.setState({
      open: false,
      query: "",
      scope: null,
      activeIndex: 0,
    });
  });

  it("opens, updates query, clears scope, and closes", () => {
    const store = useCommandPaletteStore.getState();
    store.openPalette({ folderId: "f-ml", label: "ML-курсовая", badge: "M" });
    expect(useCommandPaletteStore.getState().open).toBe(true);
    expect(useCommandPaletteStore.getState().scope?.folderId).toBe("f-ml");

    useCommandPaletteStore.getState().setQuery("обзор");
    expect(useCommandPaletteStore.getState().query).toBe("обзор");

    useCommandPaletteStore.getState().clearScope();
    expect(useCommandPaletteStore.getState().scope).toBeNull();

    useCommandPaletteStore.getState().closePalette();
    expect(useCommandPaletteStore.getState().open).toBe(false);
    expect(useCommandPaletteStore.getState().query).toBe("");
  });
});
