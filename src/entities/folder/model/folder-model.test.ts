import { describe, expect, it } from "vitest";

import {
  MOCK_FOLDER_SETTINGS,
  MOCK_FOLDER_TREE,
} from "@/entities/folder/api/mocks/folders";

import {
  countWaitingChats,
  folderAggregateStatus,
  hasUnreadInFolder,
  statusLabelFor,
} from "./status";
import {
  addChatToFolder,
  addDocumentToFolder,
  attachKnowledgeBaseToFolderSettings,
  countFolderChats,
  countFolderDocuments,
  createFolder,
  deleteChatFromTree,
  deleteDocumentFromTree,
  deleteFolder,
  detachKnowledgeBaseFromFolderSettings,
  findFolder,
  markChatRead,
  markFolderRead,
  renameChatInTree,
  renameDocumentInTree,
  renameFolder,
  toggleFolderPin,
  toggleSourceInFolderSettings,
  updateFolderSettings,
} from "./tree";

describe("folder tree pure mutations", () => {
  it("creates, renames, pins, and deletes a folder with undo", () => {
    const created = createFolder(MOCK_FOLDER_TREE, {
      name: "  Магистратура  ",
      tone: "teal",
    });
    expect(created.created.name).toBe("Магистратура");
    expect(created.created.initials).toBe("М");
    expect(created.tree.folders).toHaveLength(
      MOCK_FOLDER_TREE.folders.length + 1
    );

    const renamed = renameFolder(
      created.tree,
      created.created.id,
      "Магистратура 2026"
    );
    expect(findFolder(renamed, created.created.id)?.name).toBe(
      "Магистратура 2026"
    );

    const pinned = toggleFolderPin(renamed, created.created.id);
    expect(findFolder(pinned, created.created.id)?.pinned).toBe(true);

    const deleted = deleteFolder(pinned, created.created.id);
    expect(deleted.item?.id).toBe(created.created.id);
    expect(findFolder(deleted.tree, created.created.id)).toBeNull();
    expect(deleted.undoTree).toBe(pinned);
  });

  it("counts nested documents and chats accurately", () => {
    const ml = findFolder(MOCK_FOLDER_TREE, "ml-coursework");
    expect(ml).not.toBeNull();
    if (!ml) return;
    expect(countFolderDocuments(ml)).toBe(2);
    expect(countFolderChats(ml)).toBe(7);
  });

  it("marks individual chats and entire folders as read", () => {
    const afterChat = markChatRead(MOCK_FOLDER_TREE, "chat-metrics");
    const mlAfterChat = findFolder(afterChat, "ml-coursework");
    expect(mlAfterChat).not.toBeNull();
    if (!mlAfterChat) return;
    expect(hasUnreadInFolder(mlAfterChat)).toBe(false);

    const afterFolder = markFolderRead(MOCK_FOLDER_TREE, "ml-coursework");
    const ml = findFolder(afterFolder, "ml-coursework");
    expect(ml).not.toBeNull();
    if (!ml) return;
    expect(hasUnreadInFolder(ml)).toBe(false);
    // Другие статусы (`running`, `waiting`) при прочтении не сбрасываются.
    expect(countWaitingChats(ml)).toBe(2);
  });

  it("attaches/detaches KB IDs and toggles autocomplete only in FolderSettings", () => {
    const attached = attachKnowledgeBaseToFolderSettings(
      MOCK_FOLDER_SETTINGS,
      "thesis",
      "rag"
    );
    expect(attached.find((s) => s.folderId === "thesis")?.kbIds).toEqual([
      "gost",
      "rag",
    ]);

    const detached = detachKnowledgeBaseFromFolderSettings(
      attached,
      "thesis",
      "gost"
    );
    expect(detached.find((s) => s.folderId === "thesis")?.kbIds).toEqual([
      "rag",
    ]);

    const updated = updateFolderSettings(detached, "thesis", {
      autocompleteEnabled: false,
      agentId: "an",
    });
    const thesis = updated.find((s) => s.folderId === "thesis");
    expect(thesis?.autocompleteEnabled).toBe(false);
    expect(thesis?.agentId).toBe("an");

    const toggledOff = toggleSourceInFolderSettings(updated, "thesis", "s1");
    expect(
      toggledOff.find((s) => s.folderId === "thesis")?.sourceIds
    ).toBeDefined();
  });

  it("adds, renames, and deletes chats and documents in folder tree", () => {
    const withChat = addChatToFolder(MOCK_FOLDER_TREE, "thesis", {
      kind: "chat",
      id: "chat-new-1",
      name: "Новый чат",
      lastActivityAt: "2026-12-25T10:00:00Z",
    });
    const renamedChat = renameChatInTree(withChat, "chat-new-1", "План главы");
    const thesis1 = findFolder(renamedChat, "thesis");
    expect(
      thesis1?.entries.some(
        (e) =>
          e.kind === "chat" && e.id === "chat-new-1" && e.name === "План главы"
      )
    ).toBe(true);

    const deletedChat = deleteChatFromTree(renamedChat, "chat-new-1");
    expect(
      findFolder(deletedChat, "thesis")?.entries.some(
        (e) => e.id === "chat-new-1"
      )
    ).toBe(false);

    const withDoc = addDocumentToFolder(MOCK_FOLDER_TREE, "thesis", {
      kind: "document",
      id: "doc-new-1",
      name: "Черновик.md",
      updatedAt: "2026-12-25T10:00:00Z",
    });
    const renamedDoc = renameDocumentInTree(withDoc, "doc-new-1", "Глава 2.md");
    expect(
      findFolder(renamedDoc, "thesis")?.entries.some(
        (e) =>
          e.kind === "document" &&
          e.id === "doc-new-1" &&
          e.name === "Глава 2.md"
      )
    ).toBe(true);

    const deletedDoc = deleteDocumentFromTree(renamedDoc, "doc-new-1");
    expect(
      findFolder(deletedDoc, "thesis")?.entries.some(
        (e) => e.id === "doc-new-1"
      )
    ).toBe(false);
  });
});

describe("folder status aggregation rules", () => {
  it("prioritizes error > waiting > running > unread and provides Russian labels", () => {
    const thesis = findFolder(MOCK_FOLDER_TREE, "thesis");
    const ml = findFolder(MOCK_FOLDER_TREE, "ml-coursework");
    const article = findFolder(MOCK_FOLDER_TREE, "journal-article");

    expect(thesis).not.toBeNull();
    expect(ml).not.toBeNull();
    expect(article).not.toBeNull();
    if (!thesis || !ml || !article) return;

    expect(folderAggregateStatus(ml)).toBe("error");
    expect(folderAggregateStatus(thesis)).toBeUndefined();
    expect(folderAggregateStatus(article)).toBeUndefined();
    expect(statusLabelFor("running")).toBe("Работает");
    expect(statusLabelFor("waiting")).toBe("Ждёт вас");
    expect(statusLabelFor("unread")).toBe("Новое");
    expect(statusLabelFor("error")).toBe("Ошибка");
  });
});
