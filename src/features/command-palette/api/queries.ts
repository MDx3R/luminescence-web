import { queryOptions } from "@tanstack/react-query";

import type {
  PaletteEntry,
  PaletteSection,
} from "@/features/command-palette/model/search";
import { apiRequest } from "@/shared/api/http-client";
import { routes } from "@/shared/config/routes";

interface ApiSearchResponseDto {
  chats?: readonly {
    chat_id?: string;
    id?: string;
    title?: string;
    name?: string;
    folder_name?: string | null;
  }[];
  documents?: readonly {
    document_id?: string;
    id?: string;
    title?: string;
    name?: string;
    path?: string | null;
  }[];
  folders?: readonly {
    folder_id?: string;
    id?: string;
    name?: string;
  }[];
  agents?: readonly {
    agent_id?: string;
    id?: string;
    name?: string;
    description?: string | null;
  }[];
  sources?: readonly {
    source_id?: string;
    id?: string;
    name?: string;
    kind?: string | null;
  }[];
}

function buildRemoteSearchSections(
  dto: ApiSearchResponseDto
): PaletteSection[] {
  const sections: PaletteSection[] = [];

  const chatEntries: PaletteEntry[] = [];
  for (const item of dto.chats ?? []) {
    const id = item.chat_id ?? item.id;
    if (!id) continue;
    chatEntries.push({
      id: `search-chat-${id}`,
      icon: "chat",
      title: item.title ?? item.name ?? "Чат",
      meta: item.folder_name ?? undefined,
      action: { kind: "navigate", href: routes.chat(id) },
    });
  }
  if (chatEntries.length > 0) {
    sections.push({ title: "Чаты", items: chatEntries });
  }

  const docEntries: PaletteEntry[] = [];
  for (const item of dto.documents ?? []) {
    const id = item.document_id ?? item.id;
    if (!id) continue;
    docEntries.push({
      id: `search-doc-${id}`,
      icon: "document",
      title: item.title ?? item.name ?? "Документ",
      meta: item.path ?? undefined,
      action: { kind: "navigate", href: routes.document(id) },
    });
  }
  if (docEntries.length > 0) {
    sections.push({ title: "Документы", items: docEntries });
  }

  const folderEntries: PaletteEntry[] = [];
  for (const item of dto.folders ?? []) {
    const id = item.folder_id ?? item.id;
    if (!id) continue;
    folderEntries.push({
      id: `search-folder-${id}`,
      icon: "folder",
      title: item.name ?? "Папка",
      action: { kind: "select-folder", folderId: id },
    });
  }
  if (folderEntries.length > 0) {
    sections.push({ title: "Папки", items: folderEntries });
  }

  const agentEntries: PaletteEntry[] = [];
  for (const item of dto.agents ?? []) {
    const id = item.agent_id ?? item.id;
    if (!id) continue;
    agentEntries.push({
      id: `search-agent-${id}`,
      icon: "agents",
      title: item.name ?? "Агент",
      meta: item.description ?? undefined,
      action: { kind: "navigate", href: routes.agent({ agent: id }) },
    });
  }
  if (agentEntries.length > 0) {
    sections.push({ title: "Агенты", items: agentEntries });
  }

  const sourceEntries: PaletteEntry[] = [];
  for (const item of dto.sources ?? []) {
    const id = item.source_id ?? item.id;
    if (!id) continue;
    sourceEntries.push({
      id: `search-source-${id}`,
      icon: "sources",
      title: item.name ?? "Источник",
      meta: item.kind ?? undefined,
      action: { kind: "navigate", href: routes.source(id) },
    });
  }
  if (sourceEntries.length > 0) {
    sections.push({ title: "Источники", items: sourceEntries });
  }

  return sections;
}

export const commandPaletteKeys = {
  all: ["search"] as const,
  query: (q: string) => [...commandPaletteKeys.all, q] as const,
};

/** Полнотекстовый поиск по всем сущностям (`GET /api/v1/search?q=...`). */
export function commandPaletteSearchQueryOptions(query: string) {
  return queryOptions<PaletteSection[]>({
    queryKey: commandPaletteKeys.query(query),
    queryFn: async () => {
      const dto = await apiRequest<ApiSearchResponseDto>(
        `/api/v1/search?q=${encodeURIComponent(query)}`
      );
      return buildRemoteSearchSections(dto);
    },
  });
}
