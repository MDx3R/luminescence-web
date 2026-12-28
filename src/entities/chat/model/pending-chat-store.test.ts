import { beforeEach, describe, expect, it, vi } from "vitest";

import { chatDetailQueryOptions } from "@/entities/chat/api/queries";
import { replaceChatIdInList } from "@/entities/chat/model/cache";
import {
  allocatePendingChatId,
  isPendingChatId,
  peekNextPendingChatId,
  resetPendingChatSeq,
  usePendingChatStore,
} from "@/entities/chat/model/pending-chat-store";
import type { ChatSummary } from "@/entities/chat/model/types";
import { replaceChatIdInTree } from "@/entities/folder/model/tree";
import type { FolderTree } from "@/entities/folder/model/types";

describe("pending-chat-store & optimistic ID migration", () => {
  beforeEach(() => {
    resetPendingChatSeq();
    usePendingChatStore.getState().reset();
  });

  it("allocates deterministic pending chat IDs matching peekNextPendingChatId", () => {
    expect(peekNextPendingChatId()).toBe("chat-pending-1");
    expect(allocatePendingChatId()).toBe("chat-pending-1");
    expect(peekNextPendingChatId()).toBe("chat-pending-2");
    expect(allocatePendingChatId()).toBe("chat-pending-2");
    expect(isPendingChatId("chat-pending-1")).toBe(true);
    expect(isPendingChatId("chat-pending-42")).toBe(true);
    expect(isPendingChatId("550e8400-e29b-41d4-a716-446655440000")).toBe(false);
  });

  it("resolves temp IDs, migrates active streams, and aborts cleanly", () => {
    const abort = vi.fn();
    const store = usePendingChatStore.getState();

    store.registerStream("chat-pending-1", abort);
    store.resolveChatId("chat-pending-1", "server-uuid-1");
    store.migrateStream("chat-pending-1", "server-uuid-1");
    store.setStreamMessageId("server-uuid-1", "assistant-msg-1");

    expect(usePendingChatStore.getState().resolvedIds["chat-pending-1"]).toBe(
      "server-uuid-1"
    );
    expect(
      usePendingChatStore.getState().activeStreams["chat-pending-1"]
    ).toBeUndefined();
    expect(
      usePendingChatStore.getState().activeStreams["server-uuid-1"]?.messageId
    ).toBe("assistant-msg-1");

    const cancelledMsgId = usePendingChatStore
      .getState()
      .cancelActiveStream("server-uuid-1");
    expect(abort).toHaveBeenCalledTimes(1);
    expect(cancelledMsgId).toBe("assistant-msg-1");
    expect(
      usePendingChatStore.getState().activeStreams["server-uuid-1"]
    ).toBeUndefined();
  });

  it("replaces temporary chat IDs in summary lists without duplicates", () => {
    const list: ChatSummary[] = [
      {
        id: "chat-pending-1",
        title: "First",
        folderId: null,
        agentId: "universal",
        status: "working",
        updatedAt: "2026-12-28T10:00:00Z",
        messageCount: 2,
      },
      {
        id: "server-uuid-1",
        title: "Already synced",
        folderId: null,
        agentId: "universal",
        status: "idle",
        updatedAt: "2026-12-28T10:00:00Z",
        messageCount: 2,
      },
    ];

    const migrated = replaceChatIdInList(
      list,
      "chat-pending-1",
      "server-uuid-1"
    );
    expect(migrated).toHaveLength(1);
    expect(migrated[0]?.id).toBe("server-uuid-1");
  });

  it("replaces temporary chat IDs across folders and looseChats without duplicates", () => {
    const tree: FolderTree = {
      folders: [
        {
          kind: "folder",
          id: "f1",
          name: "Folder 1",
          initials: "F",
          tone: "folder",
          pinned: false,
          entries: [
            {
              kind: "chat",
              id: "chat-pending-1",
              name: "Optimistic",
              lastActivityAt: "2026-12-28T10:00:00Z",
            },
          ],
        },
      ],
      looseChats: [
        {
          kind: "chat",
          id: "chat-pending-2",
          name: "Loose",
          lastActivityAt: "2026-12-28T10:00:00Z",
        },
      ],
    };

    const migratedFolder = replaceChatIdInTree(
      tree,
      "chat-pending-1",
      "server-1"
    );
    expect(migratedFolder.folders[0]?.entries[0]?.id).toBe("server-1");

    const migratedLoose = replaceChatIdInTree(
      migratedFolder,
      "chat-pending-2",
      "server-2"
    );
    expect(migratedLoose.looseChats[0]?.id).toBe("server-2");
  });

  it("sets infinite staleTime for pending chat IDs without overriding defaults for UUID chats", () => {
    const pendingOpts = chatDetailQueryOptions("chat-pending-1");
    expect(pendingOpts.staleTime).toBe(Number.POSITIVE_INFINITY);
    expect(pendingOpts.refetchOnWindowFocus).toBe(false);

    const serverOpts = chatDetailQueryOptions(
      "550e8400-e29b-41d4-a716-446655440999"
    );
    expect("staleTime" in serverOpts).toBe(false);
    expect("refetchOnWindowFocus" in serverOpts).toBe(false);
  });
});
