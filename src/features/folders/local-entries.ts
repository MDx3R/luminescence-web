import type { QueryClient } from "@tanstack/react-query";

import type { ChatTranscript } from "@/features/chats/model";
import { documentQueries } from "@/features/documents/api";
import { folderQueries } from "@/features/folders/api";
import type {
  DocumentEntry,
  Folder,
  FolderSettings,
} from "@/features/folders/model";
import {
  localDocumentId,
  nextDocumentName,
} from "@/features/folders/sidebar-model";
import {
  findFolder,
  insertEntry,
  listAncestors,
} from "@/features/folders/tree";

const EMPTY_SOURCES: FolderSettings["sources"] = {
  mode: "custom",
  scopeIds: [],
  tags: [],
  sourceIds: [],
};

const localMarkdown = new Map<string, string>();

/** Текст локального документа: экспорт и копия читают его, маршрут страницы — нет. */
export function rememberLocalMarkdown(id: string, markdown: string) {
  localMarkdown.set(id, markdown);
}

export function localMarkdownOf(id: string): string | undefined {
  return localMarkdown.get(id);
}

/** Новая папка в конце дерева и пустые настройки, чтобы окно открылось сразу. */
export function insertLocalFolder(queryClient: QueryClient): Folder | null {
  const tree = queryClient.getQueryData(folderQueries.tree().queryKey);
  if (!tree) return null;
  const folder: Folder = {
    kind: "folder",
    id: `local-folder:${crypto.randomUUID()}`,
    name: "Новая папка",
    entries: [],
  };
  queryClient.setQueryData(
    folderQueries.tree().queryKey,
    insertEntry(tree, null, folder, tree.folders.length)
  );
  const settings: FolderSettings = {
    folderId: folder.id,
    presetId: "universal-assistant",
    sources: EMPTY_SOURCES,
  };
  queryClient.setQueryData(
    folderQueries.settings(folder.id).queryKey,
    settings
  );
  return folder;
}

/** Новый документ в начале папки. Имена соседей уже заняты, поэтому номер растёт. */
export function insertLocalDocument(
  queryClient: QueryClient,
  parentId: string,
  siblingNames: readonly string[]
): DocumentEntry | null {
  const tree = queryClient.getQueryData(folderQueries.tree().queryKey);
  const parent = tree && findFolder(tree, parentId);
  if (!tree || !parent) return null;
  const document: DocumentEntry = {
    kind: "document",
    id: localDocumentId(),
    name: nextDocumentName(siblingNames),
  };
  rememberLocalMarkdown(document.id, `# ${document.name}\n`);
  queryClient.setQueryData(
    folderQueries.tree().queryKey,
    insertEntry(tree, parentId, document, 0)
  );
  return document;
}

/** Копия сразу после исходного документа, с тем же текстом. */
export async function duplicateLocalDocument(
  queryClient: QueryClient,
  source: DocumentEntry
): Promise<DocumentEntry | null> {
  const tree = queryClient.getQueryData(folderQueries.tree().queryKey);
  if (!tree) return null;
  const parent = listAncestors(tree, source.id).at(-1);
  if (!parent) return null;
  const index = parent.entries.findIndex((entry) => entry.id === source.id);
  const copy: DocumentEntry = {
    kind: "document",
    id: localDocumentId(),
    name: `${source.name} (копия)`,
  };
  const stored = localMarkdownOf(source.id);
  const markdown =
    stored ??
    (await queryClient
      .fetchQuery(documentQueries.folderDocument(source.id))
      .then((text) => text.markdown)
      .catch(() => `# ${source.name}\n`));
  rememberLocalMarkdown(copy.id, markdown);
  const latest =
    queryClient.getQueryData(folderQueries.tree().queryKey) ?? tree;
  queryClient.setQueryData(
    folderQueries.tree().queryKey,
    insertEntry(
      latest,
      parent.id,
      copy,
      index < 0 ? parent.entries.length : index + 1
    )
  );
  return copy;
}

/** Файл чата: заголовок и реплики, пустой чат остаётся файлом с одной строкой. */
export function chatMarkdown(
  title: string,
  transcript: ChatTranscript
): string {
  const lines = [`# ${title}`, ""];
  if (transcript.messages.length === 0) {
    lines.push("Пока нет сообщений.");
    return lines.join("\n");
  }
  for (const message of transcript.messages) {
    if (message.role === "user") {
      lines.push("## Вы", "", message.text, "");
      continue;
    }
    const text = message.blocks
      .map((block) => {
        if (block.kind === "code") return `\`\`\`\n${block.text}\n\`\`\``;
        if (block.kind === "quote") return block.text;
        return block.content
          .map((part) =>
            typeof part === "string" ? part : `[${part.citation}]`
          )
          .join("");
      })
      .join("\n\n");
    lines.push("## Ассистент", "", text, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}
