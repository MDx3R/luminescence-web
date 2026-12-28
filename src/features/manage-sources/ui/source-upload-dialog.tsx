"use client";

import { useRef, useState } from "react";

import {
  formatFileSizeRu,
  type MockUploadedFileInput,
  type Source,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import { useManageSourcesStore } from "@/features/manage-sources/model/store";
import { isApiEnabled } from "@/shared/api/config";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooterActions,
  DialogSurface,
} from "@/shared/ui/dialog";
import { Field } from "@/shared/ui/field";
import { Icon } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";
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

const URL_RE = /^https?:\/\/\S+\.\S+/i;

/**
 * Упрощённое модальное окно добавления источника (`MvpSources.dc.html`):
 * вкладки «Файл» и «Ссылка» (без баз знаний и тегов).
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
  const [mode, setMode] = useState<"file" | "url">("file");
  const [selectedFile, setSelectedFile] =
    useState<MockUploadedFileInput | null>(null);
  const [nativeFile, setNativeFile] = useState<File | undefined>(undefined);
  const [urlValue, setUrlValue] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const { uploadMockFile, uploadLinkSource } = useSourceMutations();

  const isUrlValid = URL_RE.test(urlValue.trim());
  const canSubmit = mode === "file" ? Boolean(selectedFile) : isUrlValid;

  function resetForm() {
    setMode("file");
    setSelectedFile(null);
    setNativeFile(undefined);
    setUrlValue("");
    setIsDragging(false);
  }

  function handleClose() {
    setUploadModalOpen(false);
    resetForm();
  }

  function handleNativeFile(file: File | undefined) {
    if (!file) return;
    setNativeFile(file);
    setSelectedFile({
      name: file.name,
      sizeBytes: file.size || 240_000,
      mimeType: file.type || undefined,
    });
  }

  function handleSubmit() {
    const apiEnabled = isApiEnabled();

    if (mode === "file") {
      if (!selectedFile) return;
      const created = uploadMockFile(selectedFile, {
        nativeFile,
        onRemoteCreated: apiEnabled
          ? (serverSource) => {
              selectSource(serverSource.id);
              onUploaded?.(serverSource);
            }
          : undefined,
      });
      if (!apiEnabled) {
        selectSource(created.id);
        onUploaded?.(created);
      }
      handleClose();
      return;
    }

    const trimmedUrl = urlValue.trim();
    if (!URL_RE.test(trimmedUrl)) return;
    let displayName = trimmedUrl;
    try {
      const parsed = new URL(trimmedUrl);
      const tail = parsed.pathname.split("/").filter(Boolean).pop();
      displayName = tail ? `${parsed.hostname}/${tail}` : parsed.hostname;
    } catch {
      displayName = trimmedUrl;
    }
    const created = uploadLinkSource(displayName, trimmedUrl, {
      onRemoteCreated: apiEnabled
        ? (serverSource) => {
            selectSource(serverSource.id);
            onUploaded?.(serverSource);
          }
        : undefined,
    });
    if (!apiEnabled) {
      selectSource(created.id);
      onUploaded?.(created);
    }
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
          title="Добавить источник"
          subtitle="Загрузите файл или укажите ссылку — источник сразу появится в списке"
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
                disabled={!canSubmit}
                onClick={handleSubmit}
              >
                {mode === "file" ? "Добавить в источники" : "Добавить ссылку"}
              </Button>
            </DialogFooterActions>
          }
        >
          <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pb-[var(--space-4)]">
            <SegmentedControl
              label="Способ добавления"
              value={mode}
              options={[
                { value: "file", label: "Файл" },
                { value: "url", label: "Ссылка" },
              ]}
              onValueChange={(next) => setMode(next === "url" ? "url" : "file")}
            />

            {mode === "file" ? (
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
                  onChange={(event) =>
                    handleNativeFile(event.target.files?.[0])
                  }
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
                      onClick={() => {
                        setSelectedFile(sample);
                        setNativeFile(undefined);
                      }}
                      className="cursor-pointer rounded-pill border border-line bg-surface px-[var(--space-2)] py-[var(--space-0-5)] text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
                    >
                      {sample.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <Field label="Ссылка на статью или документ">
                <TextInput
                  type="url"
                  value={urlValue}
                  placeholder="https://arxiv.org/abs/2005.11401"
                  aria-label="Ссылка на источник"
                  onChange={(event) => setUrlValue(event.target.value)}
                />
              </Field>
            )}
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
