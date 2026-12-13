import type { Route } from "next";

import type { AgentRecord } from "@/entities/agent";
import type { ChatSummary } from "@/entities/chat";
import type { DocumentSummary } from "@/entities/document";
import type { FolderNode } from "@/entities/folder";
import type { KnowledgeBase, Source } from "@/entities/source";
import { routes, type ScreenHref } from "@/shared/config/routes";
import type { IconName } from "@/shared/ui/icon";

export type PaletteEntryAction =
  | { kind: "navigate"; href: Route | ScreenHref }
  | { kind: "select-folder"; folderId: string };

export interface PaletteEntry {
  id: string;
  icon: IconName;
  title: string;
  meta?: string;
  kbd?: string;
  action: PaletteEntryAction;
}

export interface PaletteSection {
  title: string;
  items: PaletteEntry[];
}

export interface PaletteSearchInput {
  query: string;
  scopeFolderId?: string | null;
  folders: readonly FolderNode[];
  chats: readonly ChatSummary[];
  documents: readonly DocumentSummary[];
  sources: readonly Source[];
  knowledgeBases: readonly KnowledgeBase[];
  agents: readonly AgentRecord[];
}

const MAX_PER_GROUP = 6;

function normalize(value: string): string {
  return value.trim().toLocaleLowerCase("ru-RU");
}

function matchesQuery(
  needle: string,
  ...haystacks: (string | undefined)[]
): boolean {
  if (!needle) return true;
  return haystacks.some(
    (text) => text !== undefined && normalize(text).includes(needle)
  );
}

/** Собирает сгруппированные результаты поиска по сущностям рабочей области. */
export function buildCommandPaletteSections(
  input: PaletteSearchInput
): PaletteSection[] {
  const needle = normalize(input.query);
  const folderNameById = new Map<string, string>();
  for (const folder of input.folders) {
    folderNameById.set(folder.id, folder.name);
  }

  const scopedFolderId = input.scopeFolderId ?? null;
  const sections: PaletteSection[] = [];

  const matchedChats: PaletteEntry[] = input.chats
    .filter((chat) => {
      if (scopedFolderId && chat.folderId !== scopedFolderId) return false;
      const folderName = chat.folderId
        ? folderNameById.get(chat.folderId)
        : undefined;
      return matchesQuery(needle, chat.title, folderName);
    })
    .slice(0, MAX_PER_GROUP)
    .map((chat) => ({
      id: `chat:${chat.id}`,
      icon: "chat",
      title: chat.title,
      meta: chat.folderId ? folderNameById.get(chat.folderId) : "Без папки",
      action: { kind: "navigate", href: routes.chat(chat.id) },
    }));

  if (matchedChats.length > 0) {
    sections.push({ title: "Чаты", items: matchedChats });
  }

  const matchedDocs: PaletteEntry[] = input.documents
    .filter((doc) => {
      if (scopedFolderId && doc.folderId !== scopedFolderId) return false;
      const folderName = folderNameById.get(doc.folderId);
      return matchesQuery(needle, doc.title, doc.path, folderName);
    })
    .slice(0, MAX_PER_GROUP)
    .map((doc) => ({
      id: `doc:${doc.id}`,
      icon: "document",
      title: doc.title,
      meta: folderNameById.get(doc.folderId),
      action: { kind: "navigate", href: routes.document(doc.id) },
    }));

  if (matchedDocs.length > 0) {
    sections.push({ title: "Документы", items: matchedDocs });
  }

  if (!scopedFolderId) {
    const matchedFolders: PaletteEntry[] = input.folders
      .filter((folder) => matchesQuery(needle, folder.name))
      .slice(0, MAX_PER_GROUP)
      .map((folder) => ({
        id: `folder:${folder.id}`,
        icon: "folder",
        title: folder.name,
        action: { kind: "select-folder", folderId: folder.id },
      }));

    if (matchedFolders.length > 0) {
      sections.push({ title: "Папки", items: matchedFolders });
    }
  }

  const matchedKbs: PaletteEntry[] = input.knowledgeBases
    .filter((kb) => {
      if (scopedFolderId && !kb.folderIds.includes(scopedFolderId)) {
        return false;
      }
      return matchesQuery(needle, kb.name, kb.description);
    })
    .slice(0, MAX_PER_GROUP)
    .map((kb) => ({
      id: `kb:${kb.id}`,
      icon: "database",
      title: kb.name,
      meta: "База знаний",
      action: { kind: "navigate", href: routes.source(kb.id) },
    }));

  const matchedSources: PaletteEntry[] = input.sources
    .filter((source) =>
      matchesQuery(needle, source.name, source.origin, source.tags.join(" "))
    )
    .slice(0, MAX_PER_GROUP)
    .map((source) => ({
      id: `source:${source.id}`,
      icon: "sources",
      title: source.name,
      meta: source.meta,
      action: { kind: "navigate", href: routes.source(source.id) },
    }));

  const sourceEntries = [...matchedKbs, ...matchedSources].slice(
    0,
    MAX_PER_GROUP
  );
  if (sourceEntries.length > 0) {
    sections.push({ title: "Источники и базы знаний", items: sourceEntries });
  }

  const matchedAgents: PaletteEntry[] = input.agents
    .filter((agent) => {
      if (scopedFolderId) {
        const inFolder =
          agent.scope.kind === "local"
            ? agent.scope.folderId === scopedFolderId
            : agent.scope.linkedFolderIds.includes(scopedFolderId);
        if (!inFolder) return false;
      }
      return matchesQuery(needle, agent.name, agent.description);
    })
    .slice(0, MAX_PER_GROUP)
    .map((agent) => ({
      id: `agent:${agent.id}`,
      icon: "agents",
      title: agent.name,
      meta: agent.scope.kind === "global" ? "Мои агенты" : "В папке",
      action: { kind: "navigate", href: routes.agents },
    }));

  if (matchedAgents.length > 0) {
    sections.push({ title: "Агенты", items: matchedAgents });
  }

  const quickCommands: PaletteEntry[] = (
    [
      {
        id: "nav:home",
        icon: "compass",
        title: "Главная",
        action: { kind: "navigate", href: routes.home },
      },
      {
        id: "nav:agents",
        icon: "agents",
        title: "Мои агенты",
        action: { kind: "navigate", href: routes.agents },
      },
      {
        id: "nav:library",
        icon: "layout-grid",
        title: "Библиотека агентов",
        action: { kind: "navigate", href: routes.library },
      },
      {
        id: "nav:profile",
        icon: "circle-user",
        title: "Профиль",
        action: { kind: "navigate", href: routes.profile },
      },
    ] satisfies PaletteEntry[]
  ).filter((cmd) => matchesQuery(needle, cmd.title));

  if (quickCommands.length > 0 && !scopedFolderId) {
    sections.push({ title: "Перейти", items: quickCommands });
  }

  return sections;
}

/** Возвращает плоский список всех пунктов палитры для клавиатурной навигации. */
export function flattenPaletteEntries(
  sections: readonly PaletteSection[]
): PaletteEntry[] {
  const result: PaletteEntry[] = [];
  for (const section of sections) {
    for (const item of section.items) {
      result.push(item);
    }
  }
  return result;
}
