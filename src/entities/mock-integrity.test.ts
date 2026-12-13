import { describe, expect, it } from "vitest";

import {
  folderAgentsQueryOptions,
  libraryAgentsQueryOptions,
  myAgentsQueryOptions,
} from "@/entities/agent";
import { chatDetailQueryOptions, chatsListQueryOptions } from "@/entities/chat";
import {
  documentDetailQueryOptions,
  documentsListQueryOptions,
} from "@/entities/document";
import {
  folderSettingsListQueryOptions,
  folderTreeQueryOptions,
} from "@/entities/folder";
import { HOME_FOLDER_NONE, homeQueries } from "@/entities/home";
import {
  knowledgeBasesQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { makeQueryClient } from "@/shared/api/query-client";
import { parseScreen } from "@/shared/config/routes";

describe("mock graph referential integrity", () => {
  it("resolves every cross-entity foreign key and Home href without 404s", async () => {
    const queryClient = makeQueryClient();

    const [
      knowledgeBases,
      sources,
      myAgents,
      mlFolderAgents,
      libraryAgents,
      folderTree,
      folderSettings,
      chatSummaries,
      documentSummaries,
      homeFeed,
    ] = await Promise.all([
      queryClient.fetchQuery(knowledgeBasesQueryOptions()),
      queryClient.fetchQuery(sourcesQueryOptions()),
      queryClient.fetchQuery(myAgentsQueryOptions()),
      queryClient.fetchQuery(folderAgentsQueryOptions("ml-coursework")),
      queryClient.fetchQuery(libraryAgentsQueryOptions()),
      queryClient.fetchQuery(folderTreeQueryOptions()),
      queryClient.fetchQuery(folderSettingsListQueryOptions()),
      queryClient.fetchQuery(chatsListQueryOptions()),
      queryClient.fetchQuery(documentsListQueryOptions()),
      queryClient.fetchQuery(homeQueries.feed()),
    ]);

    const kbIds = new Set(knowledgeBases.map((kb) => kb.id));
    const sourceIds = new Set(sources.map((src) => src.id));
    const folderIds = new Set(folderTree.folders.map((folder) => folder.id));
    const chatIds = new Set(chatSummaries.map((chat) => chat.id));
    const documentIds = new Set(documentSummaries.map((doc) => doc.id));
    const allAgents = [...myAgents, ...mlFolderAgents];
    const agentIds = new Set(allAgents.map((agent) => agent.id));

    // Базы знаний совпадают с каноническим списком из Sources.dc.html.
    expect([...kbIds]).toEqual(["rag", "gost", "meth"]);
    expect(libraryAgents).toHaveLength(18);
    expect(libraryAgents[0]?.id).toBe("l1");

    // Все ссылки на БЗ и папки у агентов и в библиотеке валидны.
    for (const agent of allAgents) {
      for (const kbId of agent.kbIds) {
        expect(kbIds.has(kbId), `agent ${agent.id} -> kb ${kbId}`).toBe(true);
      }
      if (agent.scope.kind === "local") {
        expect(
          folderIds.has(agent.scope.folderId),
          `local agent ${agent.id} -> folder ${agent.scope.folderId}`
        ).toBe(true);
      } else {
        for (const folderId of agent.scope.linkedFolderIds) {
          expect(
            folderIds.has(folderId),
            `global agent ${agent.id} -> folder ${folderId}`
          ).toBe(true);
        }
      }
      if (agent.pendingUpdate?.kbIds) {
        for (const kbId of agent.pendingUpdate.kbIds.added) {
          expect(
            kbIds.has(kbId),
            `agent ${agent.id} pendingUpdate kb ${kbId}`
          ).toBe(true);
        }
      }
    }
    for (const item of libraryAgents) {
      for (const kbId of item.kbIds) {
        expect(kbIds.has(kbId), `library ${item.id} -> kb ${kbId}`).toBe(true);
      }
    }

    // Все настройки папок ссылаются на существующие папки, БЗ, источники и агентов.
    for (const settings of folderSettings) {
      expect(folderIds.has(settings.folderId)).toBe(true);
      expect(agentIds.has(settings.agentId)).toBe(true);
      for (const kbId of settings.kbIds) {
        expect(kbIds.has(kbId)).toBe(true);
      }
      for (const sourceId of settings.sourceIds) {
        expect(sourceIds.has(sourceId)).toBe(true);
      }
    }

    // Все 6 ссылок на главной («Ждёт вас» + «Недавнее») ведут на существующие сущности.
    const homeLinks = [
      ...homeFeed.waits.map((item) => item.href),
      ...homeFeed.recent.map((item) => item.href),
    ];
    expect(homeLinks).toHaveLength(6);
    for (const href of homeLinks) {
      const parsed = parseScreen(href);
      expect(parsed, `invalid home href: ${href}`).not.toBeNull();
      if (parsed?.screen === "chat") {
        expect(chatIds.has(parsed.id), `missing chat ${parsed.id}`).toBe(true);
      } else if (parsed?.screen === "document") {
        expect(
          documentIds.has(parsed.id),
          `missing document ${parsed.id}`
        ).toBe(true);
      }
    }

    // Агенты и папки на главной совпадают с существующими сущностями.
    for (const agent of homeFeed.agents) {
      expect(agentIds.has(agent.id), `home agent ${agent.id}`).toBe(true);
    }
    for (const folder of homeFeed.folders) {
      if (folder.id !== HOME_FOLDER_NONE.id) {
        expect(folderIds.has(folder.id), `home folder ${folder.id}`).toBe(true);
      }
    }

    // Все детальные чаты ссылаются на валидные папки, агентов, источники и документы в fileEdits.
    for (const summary of chatSummaries) {
      const chat = await queryClient.fetchQuery(
        chatDetailQueryOptions(summary.id)
      );
      expect(chat).not.toBeNull();
      if (!chat) continue;
      if (chat.folderId !== null) {
        expect(folderIds.has(chat.folderId)).toBe(true);
      }
      expect(agentIds.has(chat.agentId)).toBe(true);
      for (const message of chat.messages) {
        if (message.role !== "assistant") continue;
        for (const citation of message.citations ?? []) {
          expect(
            sourceIds.has(citation.sourceId),
            `chat ${chat.id} citation -> source ${citation.sourceId}`
          ).toBe(true);
        }
        if (message.fileEdits?.variant === "folder") {
          for (const file of message.fileEdits.files) {
            if (file.documentId) {
              expect(
                documentIds.has(file.documentId),
                `chat ${chat.id} fileEdit -> document ${file.documentId}`
              ).toBe(true);
            }
          }
        }
      }
    }

    // Все детальные документы ссылаются на валидные папки, чаты и источники.
    for (const summary of documentSummaries) {
      const doc = await queryClient.fetchQuery(
        documentDetailQueryOptions(summary.id)
      );
      expect(doc).not.toBeNull();
      if (!doc) continue;
      expect(folderIds.has(doc.folderId)).toBe(true);
      if (doc.chatId) {
        expect(chatIds.has(doc.chatId)).toBe(true);
      }
      for (const citation of doc.citations) {
        expect(
          sourceIds.has(citation.sourceId),
          `document ${doc.id} citation -> source ${citation.sourceId}`
        ).toBe(true);
      }
    }
  });
});
