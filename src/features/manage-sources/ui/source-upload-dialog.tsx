"use client";

import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";

import {
  formatFileSizeRu,
  formatTagHash,
  normalizeTagName,
  sourceLibraryQueryOptions,
  type MockUploadedFileInput,
  type Source,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import { useManageSourcesStore } from "@/features/manage-sources/model/store";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip } from "@/shared/ui/chip";
import {
  Dialog,
  DialogContent,
  DialogFooterActions,
  DialogSurface,
} from "@/shared/ui/dialog";
import { Icon } from "@/shared/ui/icon";
import { TextInput } from "@/shared/ui/text-input";

const SAMPLE_MOCK_FILES: readonly MockUploadedFileInput[] = [
  {
    name: "Обзор RAG 2026.pdf",
    sizeBytes: 1_420_000,
    mimeType: "application/pdf",
  },
  {
    name: "Методика оценки.md",
    sizeBytes: 18_400,
    mimeType: "text/markdown",
    content:
      "# Цель эксперимента\nСравнение точности поиска по векторному и гибридному индексу.\n\n## Метрики\nRecall@5, MRR и задержка ответа.",
  },
  {
    name: "Эксперименты Q1.csv",
    sizeBytes: 86_400,
    mimeType: "text/csv",
  },
];

export interface SourceUploadDialogProps {
  onUploaded?: (source: Source) => void;
}

/**
 * Модальное окно загрузки файла-источника (`Dialog`):
 * выбор или перетаскивание mock-файла, привязка `+ База` и `+ Тег`,
 * разбор через `parseMockUploadedFile` и мгновенная вставка в кеш TanStack Query.
 */
export function SourceUploadDialog({ onUploaded }: SourceUploadDialogProps) {
  const uploadModalOpen = useManageSourcesStore(
    (state) => state.uploadModalOpen
  );
  const setUploadModalOpen = useManageSourcesStore(
    (state) => state.setUploadModalOpen
  );
  const selectSource = useManageSourcesStore((state) => state.selectSource);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] =
    useState<MockUploadedFileInput | null>(null);
  const [selectedKbIds, setSelectedKbIds] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const { data: library } = useQuery(sourceLibraryQueryOptions());
  const { uploadMockFile } = useSourceMutations();

  const knowledgeBases = library?.knowledgeBases ?? [];
  const existingTags = library?.tags ?? [];

  function resetForm() {
    setSelectedFile(null);
    setSelectedKbIds([]);
    setSelectedTags([]);
    setTagDraft("");
    setIsDragging(false);
  }

  function handleClose() {
    setUploadModalOpen(false);
    resetForm();
  }

  function handleNativeFile(file: File | undefined) {
    if (!file) return;
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size || 240_000,
      mimeType: file.type || undefined,
    });
  }

  function toggleKb(kbId: string) {
    setSelectedKbIds((current) =>
      current.includes(kbId)
        ? current.filter((id) => id !== kbId)
        : [...current, kbId]
    );
  }

  function addTagToDraft(rawTag: string) {
    const normalized = normalizeTagName(rawTag);
    if (!normalized) return;
    setSelectedTags((current) =>
      current.includes(normalized) ? current : [...current, normalized]
    );
    setTagDraft("");
  }

  function removeDraftTag(tag: string) {
    setSelectedTags((current) => current.filter((item) => item !== tag));
  }

  function handleSubmit() {
    if (!selectedFile) return;
    const created = uploadMockFile(selectedFile, {
      kbIds: selectedKbIds,
      tags: selectedTags,
    });
    selectSource(created.id);
    onUploaded?.(created);
    handleClose();
  }

  return (
    <Dialog
      open={uploadModalOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="publish"
          title="Загрузить файл"
          subtitle="PDF, DOCX, MD, XLSX или CSV — файл сразу появится в источниках"
          closable
          onClose={handleClose}
          footer={
            <DialogFooterActions>
              <Button variant="ghost" size="sm" onClick={handleClose}>
                Отмена
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!selectedFile}
                onClick={handleSubmit}
              >
                Добавить в источники
              </Button>
            </DialogFooterActions>
          }
        >
          <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pb-[var(--space-4)]">
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setIsDragging(false);
                handleNativeFile(event.dataTransfer.files[0]);
              }}
              className={
                isDragging
                  ? "flex flex-col items-center gap-[var(--space-2)] rounded-lg border border-dashed border-accent bg-auto-surface p-[var(--space-4)] text-center"
                  : "flex flex-col items-center gap-[var(--space-2)] rounded-lg border border-dashed border-line-control bg-bg p-[var(--space-4)] text-center"
              }
            >
              <input
                ref={fileInputRef}
                type="file"
                aria-label="Выбрать файл"
                className="sr-only"
                onChange={(event) => handleNativeFile(event.target.files?.[0])}
              />
              <Icon
                name="upload"
                size="lg"
                className="text-muted"
                aria-hidden
              />
              {selectedFile ? (
                <div className="flex flex-col gap-[var(--space-0-5)]">
                  <span className="text-[length:var(--text-sm)] font-medium text-ink">
                    {selectedFile.name}
                  </span>
                  <span className="text-[length:var(--text-xs)] text-subtle">
                    {formatFileSizeRu(selectedFile.sizeBytes)}
                  </span>
                </div>
              ) : (
                <div className="text-[length:var(--text-sm)] text-muted">
                  Перетащите файл сюда или выберите с устройства
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                {selectedFile ? "Выбрать другой файл" : "Выбрать файл"}
              </Button>

              <div className="mt-[var(--space-1)] flex flex-wrap justify-center gap-[var(--space-1-5)]">
                {SAMPLE_MOCK_FILES.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    onClick={() => setSelectedFile(sample)}
                    className="cursor-pointer rounded-pill border border-line bg-surface px-[var(--space-2)] py-[var(--space-0-5)] text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
                  >
                    {sample.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-[var(--space-2)]">
              <span className="text-[length:var(--text-xs)] font-medium text-muted">
                + База
              </span>
              {knowledgeBases.length === 0 ? (
                <span className="text-[length:var(--text-xs)] text-subtle">
                  Баз знаний пока нет
                </span>
              ) : (
                <div className="flex flex-wrap gap-[var(--space-2)]">
                  {knowledgeBases.map((kb) => (
                    <label
                      key={kb.id}
                      className="inline-flex cursor-pointer items-center gap-[var(--space-1-5)] rounded-md border border-line bg-surface px-[var(--space-2-5)] py-[var(--space-1)] text-[length:var(--text-xs)] text-ink"
                    >
                      <Checkbox
                        checked={selectedKbIds.includes(kb.id)}
                        onCheckedChange={() => toggleKb(kb.id)}
                      />
                      <span>{kb.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-[var(--space-2)]">
              <span className="text-[length:var(--text-xs)] font-medium text-muted">
                + Тег
              </span>
              <div className="flex flex-wrap gap-[var(--space-1-5)]">
                {selectedTags.map((tag) => (
                  <Chip
                    key={tag}
                    variant="tag"
                    onClose={() => removeDraftTag(tag)}
                    closeLabel={`Убрать тег ${formatTagHash(tag)}`}
                  >
                    {formatTagHash(tag)}
                  </Chip>
                ))}
                {existingTags
                  .filter((tag) => !selectedTags.includes(tag.name))
                  .map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => addTagToDraft(tag.name)}
                      className="inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
                    >
                      {`+ ${formatTagHash(tag.name)}`}
                    </button>
                  ))}
              </div>

              <div className="flex items-center gap-[var(--space-2)]">
                <TextInput
                  aria-label="Новый тег для файла"
                  value={tagDraft}
                  placeholder="Введите #тег…"
                  onChange={(event) => setTagDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTagToDraft(tagDraft);
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addTagToDraft(tagDraft)}
                >
                  + Тег
                </Button>
              </div>
            </div>
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
