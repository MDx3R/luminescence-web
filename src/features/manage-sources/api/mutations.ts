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
  mapApiSource,
  normalizeTagName,
  parseMockUploadedFile,
  removeTagFromSource,
  renameKnowledgeBase,
  sourceKeys,
  type ApiSourceDto,
  type KnowledgeBase,
  type MockUploadedFileInput,
  type Source,
  type SourceLibrarySnapshot,
  type SourceWatchFrequency,
} from "@/entities/source";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";

interface ApiSourceIdResponse {
  source_id: string;
}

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
    options: {
      kbIds?: string[];
      tags?: string[];
      nativeFile?: File;
      onRemoteCreated?: (created: Source) => void;
    } = {}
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

    if (isApiEnabled()) {
      const formData = new FormData();
      const blob =
        options.nativeFile ??
        new Blob([file.content ?? ""], {
          type: file.mimeType ?? "application/octet-stream",
        });
      formData.append("file", blob, file.name);
      formData.append("name", file.name);

      void apiRequest<ApiSourceIdResponse>("/api/v1/sources/files", {
        method: "POST",
        body: formData,
      })
        .then(({ source_id }) =>
          apiRequest<ApiSourceDto>(
            `/api/v1/sources/${encodeURIComponent(source_id)}`
          )
        )
        .then((dto) => {
          const created = mapApiSource(dto);
          const snap = readSnapshot(queryClient);
          writeSnapshot(queryClient, {
            ...snap,
            sources: [
              created,
              ...snap.sources.filter(
                (item) => item.id !== parsed.id && item.id !== created.id
              ),
            ],
          });
          options.onRemoteCreated?.(created);
        })
        .catch(() => {
          showToast("Не удалось загрузить файл на сервер");
        });
    }

    return parsed;
  }

  function uploadLinkSource(
    title: string,
    url: string,
    options: { onRemoteCreated?: (created: Source) => void } = {}
  ): Source {
    const current = readSnapshot(queryClient);
    uploadSequence += 1;
    const now = getNow();
    const optimistic: Source = {
      id: `src-upload-${uploadSequence}`,
      name: title,
      kind: "link",
      ext: url.toLowerCase().includes("arxiv.org") ? "arX" : "WEB",
      origin: url,
      meta: "WEB · Индексируется",
      status: "indexing",
      indexProgress: 30,
      version: 1,
      kbIds: [],
      tags: [],
      previewText: `Источник добавлен по ссылке: ${url}`,
      sections: [],
      unsaved: false,
      createdAt: now,
      updatedAt: now,
    };

    writeSnapshot(queryClient, {
      ...current,
      sources: [optimistic, ...current.sources],
    });
    showToast(`Ссылка «${title}» добавлена в источники`);

    if (isApiEnabled()) {
      void apiRequest<ApiSourceIdResponse>("/api/v1/sources/links", {
        method: "POST",
        body: { name: title, url },
      })
        .then(({ source_id }) =>
          apiRequest<ApiSourceDto>(
            `/api/v1/sources/${encodeURIComponent(source_id)}`
          )
        )
        .then((dto) => {
          const created = mapApiSource(dto);
          const snap = readSnapshot(queryClient);
          writeSnapshot(queryClient, {
            ...snap,
            sources: [
              created,
              ...snap.sources.filter(
                (item) => item.id !== optimistic.id && item.id !== created.id
              ),
            ],
          });
          options.onRemoteCreated?.(created);
        })
        .catch(() => {
          showToast("Не удалось сохранить ссылку на сервере");
        });
    }

    return optimistic;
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
    if (isApiEnabled() && isUuid(sourceId)) {
      const nextName = patch.name.trim();
      if (nextName) {
        void apiRequest<void>(
          `/api/v1/sources/${encodeURIComponent(sourceId)}`,
          {
            method: "PATCH",
            body: { name: nextName },
          }
        ).catch(() => {
          showToast("Не удалось обновить источник на сервере");
        });
      }
    }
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
    if (isApiEnabled() && isUuid(sourceId)) {
      const encodedId = encodeURIComponent(sourceId);
      void apiRequest<void>(`/api/v1/sources/${encodedId}`, {
        method: "DELETE",
      }).catch(() => {
        writeSnapshot(queryClient, current);
        showToast("Не удалось удалить источник на сервере");
      });
      showToast("Источник удалён", {
        label: "Отменить",
        onSelect: () => {
          writeSnapshot(queryClient, current);
          void apiRequest<void>(`/api/v1/sources/${encodedId}/restore`, {
            method: "POST",
          }).catch(() => {
            showToast("Не удалось восстановить источник на сервере");
          });
        },
      });
      return;
    }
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
    if (
      isApiEnabled() &&
      isUuid(sourceId) &&
      (patch.name?.trim() || patch.watchFrequency)
    ) {
      void apiRequest<void>(`/api/v1/sources/${encodeURIComponent(sourceId)}`, {
        method: "PATCH",
        body: {
          ...(patch.name?.trim() ? { name: patch.name.trim() } : {}),
          ...(patch.watchFrequency
            ? { watch_frequency: patch.watchFrequency }
            : {}),
        },
      }).catch(() => {
        showToast("Не удалось обновить источник на сервере");
      });
    }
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
    uploadLinkSource,
    saveSourceEdits,
  };
}
