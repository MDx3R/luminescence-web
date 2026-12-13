import { describe, expect, it } from "vitest";

import { getNow } from "@/shared/lib/clock";

import {
  appendAssistantMessage,
  appendUserMessage,
  grantChatPermission,
  removeChatFromList,
  renameChatInList,
  resetChatPermissions,
  resolveAskInChat,
  resolveConfirmInChat,
  setChatModelOverride,
  toChatSummary,
  updateFileEditDecision,
  upsertChatSummary,
} from "./cache";
import { CANONICAL_PERMISSIONS, type ChatThread } from "./types";

function makeBaseChat(): ChatThread {
  return {
    id: "chat-1",
    title: "Оформление arXiv по ГОСТ",
    folderId: "folder-ml",
    agentId: "universal",
    modelOverride: null,
    status: "idle",
    updatedAt: getNow(),
    temporaryPermissions: [],
    messages: [],
  };
}

describe("chat model & cache mutations", () => {
  it("exposes exactly 6 canonical permissions", () => {
    expect(CANONICAL_PERMISSIONS.map((p) => p.id)).toEqual([
      "sources",
      "web",
      "edit",
      "create",
      "delete",
      "code",
    ]);
  });

  it("appends user and assistant messages and updates chat status", () => {
    const now = getNow();
    const afterUser = appendUserMessage(makeBaseChat(), {
      id: "m-1",
      role: "user",
      createdAt: now,
      text: "Как оформить препринт?",
    });
    expect(afterUser.status).toBe("working");
    expect(afterUser.messages).toHaveLength(1);

    const afterAssistant = appendAssistantMessage(afterUser, {
      id: "m-2",
      role: "assistant",
      createdAt: now,
      status: "ready",
      blocks: [
        { type: "paragraph", inlines: [{ type: "text", text: "Ответ" }] },
      ],
    });
    expect(afterAssistant.status).toBe("idle");
    expect(afterAssistant.messages).toHaveLength(2);
  });

  it("sets waiting status when assistant emits pending Ask or Confirm", () => {
    const now = getNow();
    const withAsk = appendAssistantMessage(makeBaseChat(), {
      id: "m-ask",
      role: "assistant",
      createdAt: now,
      status: "ready",
      blocks: [],
      ask: {
        id: "ask-1",
        status: "pending",
        questions: [
          {
            id: "q-1",
            question: "За какой период?",
            options: [{ id: "o-1", label: "Последние 3 года" }],
          },
        ],
      },
    });
    expect(withAsk.status).toBe("waiting");

    const resolved = resolveAskInChat(
      withAsk,
      "m-ask",
      [
        {
          questionId: "q-1",
          question: "За какой период?",
          answer: "Последние 3 года",
        },
      ],
      false,
      now
    );
    expect(resolved.status).toBe("idle");
    const msg = resolved.messages[0];
    expect(msg?.role === "assistant" && msg.ask?.status).toBe("answered");
  });

  it("grants temporary chat permissions on allowed-chat and resets cleanly", () => {
    const now = getNow();
    const withConfirm = appendAssistantMessage(makeBaseChat(), {
      id: "m-confirm",
      role: "assistant",
      createdAt: now,
      status: "ready",
      blocks: [],
      confirm: {
        id: "c-1",
        permissionId: "web",
        title: "Искать в интернете?",
        status: "pending",
      },
    });
    expect(withConfirm.status).toBe("waiting");

    const allowed = resolveConfirmInChat(
      withConfirm,
      "m-confirm",
      "allowed-chat",
      "Поиск в интернете · разрешено в этом чате",
      now
    );
    expect(allowed.status).toBe("idle");
    expect(allowed.temporaryPermissions).toEqual([
      { permissionId: "web", scope: "chat", grantedAt: now },
    ]);

    const deduplicated = grantChatPermission(allowed, "web", "once", now);
    expect(deduplicated.temporaryPermissions).toEqual([
      { permissionId: "web", scope: "once", grantedAt: now },
    ]);

    const cleared = resetChatPermissions(deduplicated);
    expect(cleared.temporaryPermissions).toEqual([]);
  });

  it("toggles chat-level model override vs inherit (null)", () => {
    const base = makeBaseChat();
    const overridden = setChatModelOverride(base, "opus-4-6");
    expect(overridden.modelOverride).toBe("opus-4-6");
    expect(setChatModelOverride(overridden, "opus-4-6")).toBe(overridden);
    expect(setChatModelOverride(overridden, null).modelOverride).toBeNull();
  });

  it("updates single and folder file edit decisions", () => {
    const now = getNow();
    const withFolderEdits = appendAssistantMessage(makeBaseChat(), {
      id: "m-fe",
      role: "assistant",
      createdAt: now,
      status: "ready",
      blocks: [],
      fileEdits: {
        variant: "folder",
        id: "fe-1",
        title: "Изменения в папке · 2 файла",
        files: [
          {
            id: "f-1",
            documentId: "chapter-2",
            path: "Глава 2. Методика.md",
            added: 18,
            removed: 4,
            state: "pending",
            lines: [],
          },
          {
            id: "f-2",
            documentId: "refs",
            path: "Список литературы.md",
            added: 12,
            removed: 3,
            state: "pending",
            lines: [],
          },
        ],
      },
    });

    const singleAccepted = updateFileEditDecision(
      withFolderEdits,
      "m-fe",
      "applied",
      "f-1"
    );
    const msg = singleAccepted.messages[0];
    if (msg?.role === "assistant" && msg.fileEdits?.variant === "folder") {
      expect(msg.fileEdits.files[0]?.state).toBe("applied");
      expect(msg.fileEdits.files[1]?.state).toBe("pending");
    } else {
      throw new Error("Expected folder fileEdits");
    }
  });

  it("renames, upserts, and removes chat summaries immutably", () => {
    const summary = toChatSummary(makeBaseChat());
    const list = upsertChatSummary([], summary);
    expect(list).toHaveLength(1);

    const renamed = renameChatInList(list, "chat-1", "Новый заголовок");
    expect(renamed[0]?.title).toBe("Новый заголовок");

    const removed = removeChatFromList(renamed, "chat-1");
    expect(removed).toEqual([]);
  });
});
