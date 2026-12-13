"use client";

import { useQueryClient, type QueryClient } from "@tanstack/react-query";

import {
  attachKnowledgeBaseToFolderSettings,
  detachKnowledgeBaseFromFolderSettings,
  folderKeys,
  type FolderSettings,
} from "@/entities/folder";
import {
  addTag,
  addTagToSource,
  attachKnowledgeBaseToFolder,
  attachSourceToKnowledgeBase,
  createKnowledgeBase,
  deleteKnowledgeBase,
  deleteTag,
  detachKnowledgeBaseFromFolder,
  detachSourceFromKnowledgeBase,
  duplicateKnowledgeBase,
  formatTagHash,
  normalizeTagName,
  parseMockUploadedFile,
  removeTagFromSource,
  renameKnowledgeBase,
  sourceKeys,
  type KnowledgeBase,
  type MockUploadedFileInput,
  type Source,
  type SourceLibrarySnapshot,
  type SourceWatchFrequency,
} from "@/entities/source";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";

const EMPTY_SNAPSHOT: SourceLibrarySnapshot = {
  knowledgeBases: [],
  tags: [],
  sources: [],
};

let uploadSequence = 0;

function readSnapshot(queryClient: QueryClient): SourceLibrarySnapshot {
  const snapshot = queryClient.getQueryData<SourceLibrarySnapshot>(
    sourceKeys.library()
  );
  if (snapshot) return snapshot;
  return {
    knowledgeBases:
      queryClient.getQueryData<KnowledgeBase[]>(sourceKeys.knowledgeBases()) ??
      EMPTY_SNAPSHOT.knowledgeBases,
    tags:
      queryClient.getQueryData<SourceLibrarySnapshot["tags"]>(
        sourceKeys.tags()
      ) ?? EMPTY_SNAPSHOT.tags,
    sources:
      queryClient.getQueryData<Source[]>(sourceKeys.lists()) ??
      EMPTY_SNAPSHOT.sources,
  };
}

function writeSnapshot(
  queryClient: QueryClient,
  snapshot: SourceLibrarySnapshot
): void {
  queryClient.setQueryData(sourceKeys.library(), snapshot);
  queryClient.setQueryData(
    sourceKeys.knowledgeBases(),
    snapshot.knowledgeBases
  );
  queryClient.setQueryData(sourceKeys.tags(), snapshot.tags);
  queryClient.setQueryData(sourceKeys.lists(), snapshot.sources);
  for (const source of snapshot.sources) {
    queryClient.setQueryData(sourceKeys.detail(source.id), source);
  }
}

/** Набор мутаций TanStack Query для 3-зонной библиотеки источников. */
export function useSourceMutations() {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  function createKb(name: string, description?: string): KnowledgeBase {
    const current = readSnapshot(queryClient);
    const { snapshot, created } = createKnowledgeBase(current, {
      name,
      description,
      now: getNow(),
    });
    writeSnapshot(queryClient, snapshot);
    showToast(`База знаний «${created.name}» создана`);
    return created;
  }

  function renameKb(kbId: string, name: string): void {
    const current = readSnapshot(queryClient);
    const next = renameKnowledgeBase(current, kbId, name, getNow());
    if (next === current) return;
    writeSnapshot(queryClient, next);
    showToast(`База знаний переименована в «${name.trim()}»`);
  }

  function duplicateKb(kbId: string): KnowledgeBase | null {
    const current = readSnapshot(queryClient);
    const result = duplicateKnowledgeBase(current, kbId, { now: getNow() });
    if (!result.item) return null;
    writeSnapshot(queryClient, result.snapshot);
    showToast(`База «${result.item.name}» создана`, {
      label: "Отменить",
      onSelect: () => writeSnapshot(queryClient, result.undoSnapshot),
    });
    return result.item;
  }

  function deleteKb(kbId: string): void {
    const current = readSnapshot(queryClient);
    const result = deleteKnowledgeBase(current, kbId);
    if (!result.item) return;
    writeSnapshot(queryClient, result.snapshot);
    showToast(`База знаний «${result.item.name}» удалена`, {
      label: "Отменить",
      onSelect: () => writeSnapshot(queryClient, result.undoSnapshot),
    });
  }

  function addKbToFolder(
    kbId: string,
    folderId: string,
    folderName?: string
  ): void {
    const current = readSnapshot(queryClient);
    const now = getNow();
    const next = attachKnowledgeBaseToFolder(current, kbId, folderId, now);
    writeSnapshot(queryClient, next);

    queryClient.setQueryData<FolderSettings[]>(
      folderKeys.settingsList(),
      (settingsList) =>
        settingsList
          ? attachKnowledgeBaseToFolderSettings(settingsList, folderId, kbId)
          : settingsList
    );
    queryClient.setQueryData<FolderSettings | null>(
      folderKeys.settings(folderId),
      (settings) =>
        settings
          ? (attachKnowledgeBaseToFolderSettings(
              [settings],
              folderId,
              kbId
            )[0] ?? settings)
          : settings
    );

    showToast(
      folderName
        ? `База знаний добавлена в папку «${folderName}»`
        : "База знаний добавлена в папку"
    );
  }

  function removeKbFromFolder(kbId: string, folderId: string): void {
    const current = readSnapshot(queryClient);
    const next = detachKnowledgeBaseFromFolder(
      current,
      kbId,
      folderId,
      getNow()
    );
    writeSnapshot(queryClient, next);

    queryClient.setQueryData<FolderSettings[]>(
      folderKeys.settingsList(),
      (settingsList) =>
        settingsList
          ? detachKnowledgeBaseFromFolderSettings(settingsList, folderId, kbId)
          : settingsList
    );
    queryClient.setQueryData<FolderSettings | null>(
      folderKeys.settings(folderId),
      (settings) =>
        settings
          ? (detachKnowledgeBaseFromFolderSettings(
              [settings],
              folderId,
              kbId
            )[0] ?? settings)
          : settings
    );

    showToast("База знаний отвязана от папки");
  }

  function attachSourceToKb(sourceId: string, kbId: string): void {
    const current = readSnapshot(queryClient);
    const next = attachSourceToKnowledgeBase(current, sourceId, kbId, getNow());
    if (next === current) return;
    writeSnapshot(queryClient, next);
  }

  function detachSourceFromKb(sourceId: string, kbId: string): void {
    const current = readSnapshot(queryClient);
    const next = detachSourceFromKnowledgeBase(
      current,
      sourceId,
      kbId,
      getNow()
    );
    if (next === current) return;
    writeSnapshot(queryClient, next);
  }

  function createTag(rawName: string): void {
    const current = readSnapshot(queryClient);
    const { snapshot, tag } = addTag(current, rawName);
    if (!tag) return;
    writeSnapshot(queryClient, snapshot);
    showToast(`Тег ${formatTagHash(tag.name)} создан`);
  }

  function attachTagToSource(sourceId: string, rawTagName: string): void {
    const current = readSnapshot(queryClient);
    const next = addTagToSource(current, sourceId, rawTagName, getNow());
    if (next === current) return;
    writeSnapshot(queryClient, next);
  }

  function detachTagFromSource(sourceId: string, rawTagName: string): void {
    const current = readSnapshot(queryClient);
    const next = removeTagFromSource(current, sourceId, rawTagName, getNow());
    if (next === current) return;
    writeSnapshot(queryClient, next);
  }

  function removeTag(tagName: string): void {
    const current = readSnapshot(queryClient);
    const result = deleteTag(current, tagName);
    if (!result.item) return;
    writeSnapshot(queryClient, result.snapshot);
    showToast(`Тег ${formatTagHash(result.item.name)} удалён`, {
      label: "Отменить",
      onSelect: () => writeSnapshot(queryClient, result.undoSnapshot),
    });
  }

  function uploadMockFile(
    file: MockUploadedFileInput,
    options: { kbIds?: string[]; tags?: string[] } = {}
  ): Source {
    const current = readSnapshot(queryClient);
    uploadSequence += 1;
    const now = getNow();
    const parsed = parseMockUploadedFile(file, {
      id: `src-upload-${uploadSequence}`,
      kbIds: options.kbIds,
      tags: options.tags,
      unsaved: true,
      now,
    });

    let nextSnapshot: SourceLibrarySnapshot = {
      ...current,
      sources: [parsed, ...current.sources],
    };

    for (const tagName of parsed.tags) {
      nextSnapshot = addTag(nextSnapshot, tagName).snapshot;
    }

    writeSnapshot(queryClient, nextSnapshot);
    showToast(`Файл «${parsed.name}» добавлен в источники`);
    return parsed;
  }

  function saveSourceEdits(
    sourceId: string,
    patch: { name: string; previewText: string }
  ): Source | null {
    const current = readSnapshot(queryClient);
    const now = getNow();
    let saved: Source | null = null;

    const sources = current.sources.map((source) => {
      if (source.id !== sourceId) return source;
      const trimmedName = patch.name.trim() || source.name;
      const nextVersion = source.version + 1;
      saved = {
        ...source,
        name: trimmedName,
        previewText: patch.previewText,
        unsaved: false,
        version: nextVersion,
        updatedAt: now,
      };
      return saved;
    });

    if (!saved) return null;
    writeSnapshot(queryClient, { ...current, sources });
    showToast("Источник сохранён");
    return saved;
  }

  function renameTag(oldTagName: string, rawNextName: string): void {
    const normalized = normalizeTagName(rawNextName);
    if (!normalized || normalized === oldTagName) return;
    const current = readSnapshot(queryClient);
    const exists = current.tags.some((t) => t.name === normalized);
    const nextTags = exists
      ? current.tags.filter((t) => t.name !== oldTagName)
      : current.tags.map((t) =>
          t.name === oldTagName ? { ...t, name: normalized } : t
        );
    const nextSources = current.sources.map((src) => {
      if (!src.tags.includes(oldTagName)) return src;
      const deduped = Array.from(
        new Set(src.tags.map((t) => (t === oldTagName ? normalized : t)))
      );
      return { ...src, tags: deduped };
    });
    writeSnapshot(queryClient, {
      ...current,
      tags: nextTags,
      sources: nextSources,
    });
  }

  function deleteSource(sourceId: string): void {
    const current = readSnapshot(queryClient);
    const target = current.sources.find((item) => item.id === sourceId);
    if (!target) return;
    const nextSnapshot: SourceLibrarySnapshot = {
      ...current,
      sources: current.sources.filter((item) => item.id !== sourceId),
    };
    writeSnapshot(queryClient, nextSnapshot);
    showToast("Источник удалён", {
      label: "Отменить",
      onSelect: () => writeSnapshot(queryClient, current),
    });
  }

  function updateSourceMeta(
    sourceId: string,
    patch: {
      name?: string;
      watchFrequency?: SourceWatchFrequency;
      status?: Source["status"];
      indexProgress?: number;
    }
  ): void {
    const current = readSnapshot(queryClient);
    const now = getNow();
    const sources = current.sources.map((source) => {
      if (source.id !== sourceId) return source;
      return {
        ...source,
        ...patch,
        updatedAt: now,
      };
    });
    writeSnapshot(queryClient, { ...current, sources });
  }

  function restoreSourceVersion(
    sourceId: string,
    fromVersionNumber: number
  ): void {
    const current = readSnapshot(queryClient);
    const target = current.sources.find((item) => item.id === sourceId);
    if (!target) return;
    const nextVersion = target.version + 1;
    const nextSnapshot: SourceLibrarySnapshot = {
      ...current,
      sources: current.sources.map((source) =>
        source.id === sourceId
          ? { ...source, version: nextVersion, updatedAt: getNow() }
          : source
      ),
    };
    writeSnapshot(queryClient, nextSnapshot);
    showToast(`v${fromVersionNumber} восстановлена как v${nextVersion}`, {
      label: "Отменить",
      onSelect: () => writeSnapshot(queryClient, current),
    });
  }

  return {
    createKb,
    renameKb,
    duplicateKb,
    deleteKb,
    addKbToFolder,
    removeKbFromFolder,
    attachSourceToKb,
    detachSourceFromKb,
    createTag,
    renameTag,
    attachTagToSource,
    detachTagFromSource,
    removeTag,
    deleteSource,
    updateSourceMeta,
    restoreSourceVersion,
    uploadMockFile,
    saveSourceEdits,
  };
}
