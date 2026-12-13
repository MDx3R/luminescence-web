import { beforeEach, describe, expect, it } from "vitest";

import type { DocumentRecord } from "@/entities/document";

import {
  buildDocumentExportPayload,
  buildMockAgentCommentReply,
  createUserCommentThread,
  extractAgentMention,
  reopenCommentThread,
} from "./comments";
import { useEditDocumentStore } from "./store";

const SAMPLE_AGENTS = [
  {
    id: "literature-analyst",
    name: "Аналитик литературы",
    initial: "А",
    tone: "wait" as const,
  },
  {
    id: "gost-checker",
    name: "Нормоконтролёр",
    initial: "Н",
    tone: "accent" as const,
  },
];

function makeSampleDoc(): DocumentRecord {
  return {
    id: "doc-1",
    folderId: "folder-1",
    title: "Глава 1. Обзор литературы",
    path: "Глава 1. Обзор литературы.md",
    updatedAt: "2026-04-12T10:00:00.000Z",
    markdown:
      "# Глава 1\n\nТекст с **выделением**, *курсивом*, `кодом` и [ссылкой](#q).",
    tiptap: { type: "doc", content: [] },
    citations: [],
    comments: [
      {
        id: "thread-1",
        quote: "Текст с выделением",
        anchorFrom: 10,
        anchorTo: 28,
        status: "default",
        resolved: true,
        messages: [
          {
            id: "m-1",
            author: "Вы",
            authorInitial: "Д",
            authorTone: "folder",
            time: "10:00",
            text: "Проверить термин",
          },
        ],
      },
    ],
    edits: [],
  };
}

describe("extractAgentMention", () => {
  it("returns plain body when no mention is present", () => {
    expect(extractAgentMention("Уточнить источник", SAMPLE_AGENTS)).toEqual({
      body: "Уточнить источник",
    });
  });

  it("matches multi-word agent name from known agents list", () => {
    expect(
      extractAgentMention(
        "@Аналитик литературы добавь пример из обзора",
        SAMPLE_AGENTS
      )
    ).toEqual({
      mention: "@Аналитик литературы",
      agentName: "Аналитик литературы",
      body: "добавь пример из обзора",
    });
  });

  it("falls back to single-token @mention when agent is not in list", () => {
    expect(
      extractAgentMention("@Редактор, сократи этот абзац", SAMPLE_AGENTS)
    ).toEqual({
      mention: "@Редактор",
      agentName: "Редактор",
      body: "сократи этот абзац",
    });
  });
});

describe("comment thread helpers", () => {
  it("creates user comment thread with agent-mention status when @agent is used", () => {
    const thread = createUserCommentThread({
      id: "t-new",
      messageId: "m-new",
      quote: "RAG снижает галлюцинации",
      anchorFrom: 5,
      anchorTo: 29,
      rawText: "@Аналитик литературы добавь пример",
      agents: SAMPLE_AGENTS,
    });

    expect(thread.status).toBe("agent-mention");
    expect(thread.resolved).toBe(false);
    expect(thread.agent).toMatchObject({
      agentId: "literature-analyst",
      name: "Аналитик литературы",
    });
    expect(thread.messages[0]).toMatchObject({
      mention: "@Аналитик литературы",
      text: "добавь пример",
    });
  });

  it("builds contextual mock agent reply for example requests", () => {
    const reply = buildMockAgentCommentReply({
      id: "reply-1",
      agentName: "Аналитик литературы",
      agentInitial: "А",
      agentTone: "wait",
      quote: "RAG заметно снижает долю выдуманных фактов",
      prompt: "добавь пример из обзора",
    });

    expect(reply.author).toBe("Аналитик литературы");
    expect(reply.text).toContain("Систематического обзора RAG-систем.pdf");
  });

  it("reopens a resolved comment thread without mutating original document", () => {
    const original = makeSampleDoc();
    const reopened = reopenCommentThread(original, "thread-1");

    expect(original.comments[0]?.resolved).toBe(true);
    expect(reopened.comments[0]?.resolved).toBe(false);
    expect(reopened.comments[0]?.status).toBe("default");
  });
});

describe("buildDocumentExportPayload", () => {
  it("exports raw markdown for md format", () => {
    const doc = makeSampleDoc();
    const payload = buildDocumentExportPayload(doc, "md");

    expect(payload.fileName).toBe("Глава 1. Обзор литературы.md");
    expect(payload.mimeType).toBe("text/markdown;charset=utf-8");
    expect(payload.content).toBe(doc.markdown);
  });

  it("strips markdown syntax for txt format", () => {
    const doc = makeSampleDoc();
    const payload = buildDocumentExportPayload(doc, "txt");

    expect(payload.fileName).toBe("Глава 1. Обзор литературы.txt");
    expect(payload.mimeType).toBe("text/plain;charset=utf-8");
    expect(payload.content).toBe(
      "Глава 1\n\nТекст с выделением, курсивом, кодом и ссылкой."
    );
  });
});

describe("useEditDocumentStore", () => {
  beforeEach(() => {
    useEditDocumentStore.getState().resetForDocument();
  });

  it("manages comment compose and thread open mutual exclusion", () => {
    const store = useEditDocumentStore.getState();

    store.openComment("thread-1");
    expect(useEditDocumentStore.getState().activeCommentId).toBe("thread-1");

    store.startCompose({ quote: "Фрагмент", from: 1, to: 9 });
    expect(useEditDocumentStore.getState().activeCommentId).toBeNull();
    expect(useEditDocumentStore.getState().composeSelection).toEqual({
      quote: "Фрагмент",
      from: 1,
      to: 9,
    });

    store.setComposeDraft("@Аналитик проверь");
    expect(useEditDocumentStore.getState().composeDraft).toBe(
      "@Аналитик проверь"
    );

    store.cancelCompose();
    expect(useEditDocumentStore.getState().composeSelection).toBeNull();
    expect(useEditDocumentStore.getState().composeDraft).toBe("");
  });

  it("tracks per-thread reply drafts and clears them individually", () => {
    const store = useEditDocumentStore.getState();

    store.setReplyDraft("t-1", "Спасибо");
    store.setReplyDraft("t-2", "Уточни");
    expect(useEditDocumentStore.getState().replyDrafts).toEqual({
      "t-1": "Спасибо",
      "t-2": "Уточни",
    });

    store.clearReplyDraft("t-1");
    expect(useEditDocumentStore.getState().replyDrafts).toEqual({
      "t-2": "Уточни",
    });
  });
});
