"use client";

import { Popover } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  formatTagHash,
  normalizeTagName,
  sourceLibraryQueryOptions,
  type Source,
  type SourceKind,
  type SourceWatchFrequency,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import { getSourceExtTone } from "@/features/manage-sources/lib/source-tiles";
import { useManageSourcesStore } from "@/features/manage-sources/model/store";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Chip } from "@/shared/ui/chip";
import { Dialog, DialogContent, DialogSurface } from "@/shared/ui/dialog";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { TextInput } from "@/shared/ui/text-input";
import { Tile } from "@/shared/ui/tile";

const KIND_LABELS: Record<SourceKind, string> = {
  file: "Файл",
  link: "Ссылка",
  chat: "Ответ из чата",
  "folder-document": "Документ папки",
};

const FREQ_OPTIONS: readonly {
  value: SourceWatchFrequency;
  label: string;
}[] = [
  { value: "manual", label: "Вручную" },
  { value: "day", label: "Раз в день" },
  { value: "week", label: "Раз в неделю" },
  { value: "month", label: "Раз в месяц" },
];

export interface SourceSettingsDialogProps {
  source: Source | null;
  open: boolean;
  onClose: () => void;
  onDeleted?: () => void;
}

/**
 * Диалог «Настройки источника» (`Sources.dc.html:1716-1801`):
 * название, базы знаний (`+ База`), теги (`+ Тег`), параметры по типу источника
 * (файл + OCR / частота проверки ссылки / источник сохранения) и удаление.
 */
export function SourceSettingsDialog({
  source,
  open,
  onClose,
  onDeleted,
}: SourceSettingsDialogProps) {
  const { data: library } = useQuery(sourceLibraryQueryOptions());
  const {
    createKb,
    attachSourceToKb,
    detachSourceFromKb,
    attachTagToSource,
    detachTagFromSource,
    updateSourceMeta,
    deleteSource,
  } = useSourceMutations();

  const draftsBySourceId = useManageSourcesStore(
    (state) => state.draftsBySourceId
  );
  const setSourceDraft = useManageSourcesStore((state) => state.setSourceDraft);
  const showToast = useToastStore((state) => state.showToast);

  const [ocrEnabled, setOcrEnabled] = useState(true);
  const [kbPickerOpen, setKbPickerOpen] = useState(false);
  const [kbQuery, setKbQuery] = useState("");
  const [tagPickerOpen, setTagPickerOpen] = useState(false);
  const [tagQuery, setTagQuery] = useState("");

  if (!source) return null;

  const knowledgeBases = library?.knowledgeBases ?? [];
  const allTags = library?.tags ?? [];
  const draft = draftsBySourceId[source.id];
  const nameValue = draft ? draft.name : source.name;

  const attachedKbs = knowledgeBases.filter((kb) =>
    source.kbIds.includes(kb.id)
  );

  const subtitle = `${KIND_LABELS[source.kind]} · ${source.meta
    .split(" · ")
    .slice(0, 2)
    .join(" · ")}`;

  const normalizedKbQuery = kbQuery.trim().toLowerCase();
  const filteredKbs = knowledgeBases.filter(
    (kb) =>
      !normalizedKbQuery || kb.name.toLowerCase().includes(normalizedKbQuery)
  );
  const canCreateKb =
    normalizedKbQuery.length > 0 &&
    !knowledgeBases.some((kb) => kb.name.toLowerCase() === normalizedKbQuery);

  const normalizedTagQuery = normalizeTagName(tagQuery);
  const filteredTags = allTags.filter(
    (tag) =>
      !normalizedTagQuery || tag.name.toLowerCase().includes(normalizedTagQuery)
  );
  const canCreateTag =
    normalizedTagQuery.length > 0 &&
    !allTags.some((tag) => tag.name === normalizedTagQuery);

  const handleNameChange = (nextName: string) => {
    setSourceDraft(source.id, {
      name: nextName,
      previewText: draft ? draft.previewText : source.previewText,
    });
  };

  const handleCreateKbFromPicker = () => {
    if (!canCreateKb) return;
    const created = createKb(kbQuery.trim());
    attachSourceToKb(source.id, created.id);
    setKbQuery("");
  };

  const handleCreateTagFromPicker = () => {
    if (!canCreateTag) return;
    attachTagToSource(source.id, normalizedTagQuery);
    setTagQuery("");
  };

  const handleDelete = () => {
    deleteSource(source.id);
    onClose();
    onDeleted?.();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="publish"
          title="Настройки источника"
          subtitle={subtitle}
          closable
          onClose={onClose}
          className="w-[calc(var(--modal-md-w)+var(--space-10))]"
          footer={
            <div className="flex flex-1 items-center justify-between">
              <Button variant="danger" size="sm" onClick={handleDelete}>
                <Icon name="trash-2" size="md" aria-hidden />
                Удалить источник
              </Button>
              <Button variant="primary" size="sm" onClick={onClose}>
                Готово
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-[var(--space-4)] overflow-y-auto px-[var(--space-5)] pt-[var(--space-1)] pb-[var(--space-5)]">
            <label className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] font-medium text-muted">
                Название
              </span>
              <TextInput
                aria-label="Название источника"
                value={nameValue}
                onChange={(event) => handleNameChange(event.target.value)}
              />
            </label>

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] font-medium text-muted">
                Базы знаний
              </span>
              <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
                {attachedKbs.map((kb) => (
                  <Chip
                    key={kb.id}
                    variant="mention"
                    leading={<Icon name="database" size="sm" />}
                    onClose={() => detachSourceFromKb(source.id, kb.id)}
                    closeLabel={`Убрать ${kb.name}`}
                  >
                    {kb.name}
                  </Chip>
                ))}
                <Popover.Root
                  open={kbPickerOpen}
                  onOpenChange={setKbPickerOpen}
                >
                  <Popover.Trigger className="inline-flex h-[var(--tile-24)] cursor-pointer items-center gap-[var(--space-1)] rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-sm)] font-medium text-ink hover:bg-hover">
                    <Icon name="plus" size="sm" aria-hidden />
                    База
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner
                      side="bottom"
                      align="start"
                      sideOffset={4}
                      className="z-[80]"
                    >
                      <Popover.Popup className="w-[var(--popover-w)] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop outline-none">
                        <div className="flex items-center gap-[var(--space-2)] border-b border-line px-[var(--space-2-5)] py-[var(--space-2)]">
                          <Icon
                            name="search"
                            size="md"
                            className="text-subtle"
                          />
                          <input
                            value={kbQuery}
                            onChange={(event) => setKbQuery(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleCreateKbFromPicker();
                              }
                            }}
                            placeholder="Найти или создать базу"
                            aria-label="Найти или создать базу"
                            className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
                          />
                        </div>
                        <div className="flex max-h-[calc(var(--row-h)*6)] flex-col gap-[var(--space-0-5)] overflow-y-auto p-[var(--space-1)]">
                          {filteredKbs.map((kb) => {
                            const checked = source.kbIds.includes(kb.id);
                            return (
                              <button
                                key={kb.id}
                                type="button"
                                role="menuitemcheckbox"
                                aria-checked={checked}
                                onClick={() =>
                                  checked
                                    ? detachSourceFromKb(source.id, kb.id)
                                    : attachSourceToKb(source.id, kb.id)
                                }
                                className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover"
                              >
                                <Checkbox checked={checked} readOnly />
                                <Icon
                                  name="database"
                                  size="md"
                                  className="shrink-0 text-subtle"
                                />
                                <span className="min-w-0 flex-1 truncate">
                                  {kb.name}
                                </span>
                              </button>
                            );
                          })}
                          {filteredKbs.length === 0 && !canCreateKb ? (
                            <div className="px-[var(--space-2)] py-[var(--space-3)] text-center text-[length:var(--text-xs)] text-subtle">
                              Нет совпадений
                            </div>
                          ) : null}
                        </div>
                        {canCreateKb ? (
                          <div className="border-t border-line p-[var(--space-1)]">
                            <button
                              type="button"
                              onClick={handleCreateKbFromPicker}
                              className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-accent-ink hover:bg-hover"
                            >
                              <Icon name="plus" size="md" />
                              <span className="truncate">
                                {`Создать базу «${kbQuery.trim()}»`}
                              </span>
                            </button>
                          </div>
                        ) : null}
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              </div>
            </div>

            <div className="flex flex-col gap-[var(--space-1-5)]">
              <span className="text-[length:var(--text-xs)] font-medium text-muted">
                Теги
              </span>
              <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
                {source.tags.map((tag) => (
                  <Chip
                    key={tag}
                    variant="tag"
                    onClose={() => detachTagFromSource(source.id, tag)}
                    closeLabel={`Убрать ${tag}`}
                  >
                    {formatTagHash(tag)}
                  </Chip>
                ))}
                <Popover.Root
                  open={tagPickerOpen}
                  onOpenChange={setTagPickerOpen}
                >
                  <Popover.Trigger className="inline-flex h-[var(--tile-24)] cursor-pointer items-center gap-[var(--space-1)] rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-sm)] font-medium text-ink hover:bg-hover">
                    <Icon name="plus" size="sm" aria-hidden />
                    Тег
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Positioner
                      side="bottom"
                      align="start"
                      sideOffset={4}
                      className="z-[80]"
                    >
                      <Popover.Popup className="w-[var(--popover-w)] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop outline-none">
                        <div className="flex items-center gap-[var(--space-2)] border-b border-line px-[var(--space-2-5)] py-[var(--space-2)]">
                          <Icon
                            name="search"
                            size="md"
                            className="text-subtle"
                          />
                          <input
                            value={tagQuery}
                            onChange={(event) =>
                              setTagQuery(event.target.value)
                            }
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                handleCreateTagFromPicker();
                              }
                            }}
                            placeholder="Найти или создать тег"
                            aria-label="Найти или создать тег"
                            className="min-w-0 flex-1 border-0 bg-transparent text-[length:var(--text-sm)] text-ink outline-none placeholder:text-faint"
                          />
                        </div>
                        <div className="flex max-h-[calc(var(--row-h)*6)] flex-col gap-[var(--space-0-5)] overflow-y-auto p-[var(--space-1)]">
                          {filteredTags.map((tag) => {
                            const checked = source.tags.includes(tag.name);
                            return (
                              <button
                                key={tag.id}
                                type="button"
                                role="menuitemcheckbox"
                                aria-checked={checked}
                                onClick={() =>
                                  checked
                                    ? detachTagFromSource(source.id, tag.name)
                                    : attachTagToSource(source.id, tag.name)
                                }
                                className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-tag hover:bg-hover"
                              >
                                <Checkbox checked={checked} readOnly />
                                <span className="min-w-0 flex-1 truncate">
                                  {formatTagHash(tag.name)}
                                </span>
                              </button>
                            );
                          })}
                          {filteredTags.length === 0 && !canCreateTag ? (
                            <div className="px-[var(--space-2)] py-[var(--space-3)] text-center text-[length:var(--text-xs)] text-subtle">
                              Нет совпадений
                            </div>
                          ) : null}
                        </div>
                        {canCreateTag ? (
                          <div className="border-t border-line p-[var(--space-1)]">
                            <button
                              type="button"
                              onClick={handleCreateTagFromPicker}
                              className="flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-accent-ink hover:bg-hover"
                            >
                              <Icon name="plus" size="md" />
                              <span className="truncate">
                                {`Создать тег ${formatTagHash(normalizedTagQuery)}`}
                              </span>
                            </button>
                          </div>
                        ) : null}
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              </div>
            </div>

            {source.kind === "link" ? (
              <>
                <hr className="m-0 h-px w-full border-0 bg-line" />
                <div className="flex flex-col gap-[var(--space-2-5)]">
                  <div className="flex flex-col gap-[var(--space-1-5)]">
                    <span className="text-[length:var(--text-xs)] font-medium text-muted">
                      Проверять обновления
                    </span>
                    <SegmentedControl
                      label="Проверять обновления"
                      value={source.watchFrequency ?? "manual"}
                      onValueChange={(next) =>
                        updateSourceMeta(source.id, { watchFrequency: next })
                      }
                      options={FREQ_OPTIONS}
                    />
                  </div>
                  <div className="flex items-center gap-[var(--space-2-5)]">
                    <span className="flex-1 text-[length:var(--text-sm)] text-subtle tabular-nums">
                      {(source.watchFrequency ?? "manual") === "manual"
                        ? "Последняя проверка 21 окт."
                        : "Проверено сегодня в 09:12 · изменений нет"}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        showToast("Проверено · страница не изменилась")
                      }
                    >
                      <Icon name="rotate-cw" size="md" aria-hidden />
                      Проверить сейчас
                    </Button>
                  </div>
                </div>
              </>
            ) : null}

            {source.kind === "file" ? (
              <>
                <hr className="m-0 h-px w-full border-0 bg-line" />
                <div className="flex flex-col gap-[var(--space-2-5)]">
                  <div className="flex flex-col gap-[var(--space-1-5)]">
                    <span className="text-[length:var(--text-xs)] font-medium text-muted">
                      Файл
                    </span>
                    <div className="flex items-center gap-[var(--space-2-5)] rounded-card border border-line py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-2-5)]">
                      <Tile size="md" ext tone={getSourceExtTone(source.ext)}>
                        {source.ext ?? "PDF"}
                      </Tile>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-ui-row font-medium text-ink">
                          {source.name}
                        </span>
                        <span className="text-[length:var(--text-xs)] text-subtle tabular-nums">
                          {source.size ?? source.meta}
                        </span>
                      </span>
                      <IconButton
                        label="Скачать оригинал"
                        onClick={() => showToast("Скачивание началось")}
                      >
                        <Icon name="download" size="md" />
                      </IconButton>
                      <IconButton
                        label="Заменить файл"
                        onClick={() => showToast("Выберите новый файл")}
                      >
                        <Icon name="upload" size="md" />
                      </IconButton>
                    </div>
                  </div>
                  <div className="flex items-center gap-[var(--space-2-5)]">
                    <span className="flex-1 text-[length:var(--text-base)] text-ink">
                      Распознавать текст на сканах
                    </span>
                    <Switch
                      checked={ocrEnabled}
                      aria-label="Распознавать текст на сканах"
                      onCheckedChange={setOcrEnabled}
                    />
                  </div>
                </div>
              </>
            ) : null}

            {source.kind === "chat" || source.kind === "folder-document" ? (
              <>
                <hr className="m-0 h-px w-full border-0 bg-line" />
                <div className="flex flex-col gap-[var(--space-1-5)]">
                  <span className="text-[length:var(--text-xs)] font-medium text-muted">
                    Сохранено из
                  </span>
                  <div className="flex items-center gap-[var(--space-2-5)] rounded-card border border-line py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-2-5)]">
                    <Icon
                      name={source.kind === "chat" ? "chat" : "document"}
                      size="md"
                      className={
                        source.kind === "chat"
                          ? "text-accent-ink"
                          : "text-amber"
                      }
                    />
                    <span className="min-w-0 flex-1 truncate text-ui-row text-ink">
                      {source.origin ?? source.meta}
                    </span>
                    <Button variant="outline" size="sm" onClick={onClose}>
                      Открыть
                    </Button>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
