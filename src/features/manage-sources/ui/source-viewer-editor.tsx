"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  formatTagHash,
  normalizeTagName,
  sourceLibraryQueryOptions,
  type Source,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import {
  isSourceDirty,
  useManageSourcesStore,
} from "@/features/manage-sources/model/store";
import { useSaveShortcut } from "@/shared/lib/use-save-shortcut";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Field } from "@/shared/ui/field";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { TextInput } from "@/shared/ui/text-input";
import { Textarea } from "@/shared/ui/textarea";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";

export interface SourceViewerEditorProps {
  source: Source;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
}

/**
 * Просмотр и редактирование метаданных и заметок источника:
 * `WorkspaceHeader` с индикатором `source-unsaved`, привязка баз знаний и `#тегов`,
 * сохранение по кнопке и `Ctrl + S`.
 */
export function SourceViewerEditor({
  source,
  sidebarOpen = true,
  onToggleSidebar,
}: SourceViewerEditorProps) {
  const draft = useManageSourcesStore(
    (state) => state.draftsBySourceId[source.id]
  );
  const setSourceDraft = useManageSourcesStore((state) => state.setSourceDraft);
  const clearSourceDraft = useManageSourcesStore(
    (state) => state.clearSourceDraft
  );

  const [newTag, setNewTag] = useState("");
  const { data: library } = useQuery(sourceLibraryQueryOptions());
  const {
    attachSourceToKb,
    detachSourceFromKb,
    attachTagToSource,
    detachTagFromSource,
    saveSourceEdits,
  } = useSourceMutations();

  const knowledgeBases = library?.knowledgeBases ?? [];
  const nameValue = draft?.name ?? source.name;
  const previewValue = draft?.previewText ?? source.previewText;
  const dirty = isSourceDirty(source, draft);

  function handleSave() {
    saveSourceEdits(source.id, {
      name: nameValue,
      previewText: previewValue,
    });
    clearSourceDraft(source.id);
  }

  useSaveShortcut(() => {
    if (dirty) {
      handleSave();
    }
  });

  function handleAddTag() {
    const normalized = normalizeTagName(newTag);
    if (!normalized) return;
    attachTagToSource(source.id, normalized);
    setNewTag("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-bg">
      <WorkspaceHeader
        ariaLabel="Шапка источника"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={onToggleSidebar}
        breadcrumbs={["Источники"]}
        title={nameValue}
        savedLabel={dirty ? undefined : "Сохранено"}
        statusSlot={
          dirty ? (
            <span
              data-state="source-unsaved"
              className="inline-flex items-center gap-[var(--space-1)] text-[length:var(--text-xs)] text-subtle"
            >
              <StatusIndicator status="dot-wait" decorative />
              Не сохранено
            </span>
          ) : null
        }
        actions={
          <Button
            variant={dirty ? "primary" : "outline"}
            size="sm"
            disabled={!dirty}
            onClick={handleSave}
          >
            Сохранить
          </Button>
        }
      />

      <div className="mx-auto flex w-full max-w-[var(--column-w)] flex-1 flex-col gap-[var(--space-5)] overflow-y-auto p-[var(--space-5)]">
        <div className="flex flex-col gap-[var(--space-2)]">
          <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
            {knowledgeBases.map((kb) => {
              const attached = source.kbIds.includes(kb.id);
              return attached ? (
                <Chip
                  key={kb.id}
                  variant="scope"
                  onClose={() => detachSourceFromKb(source.id, kb.id)}
                  closeLabel={`Отвязать базу «${kb.name}»`}
                >
                  {kb.name}
                </Chip>
              ) : (
                <button
                  key={kb.id}
                  type="button"
                  onClick={() => attachSourceToKb(source.id, kb.id)}
                  className="inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border border-line bg-surface px-[var(--space-2)] text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
                >
                  {`+ ${kb.name}`}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-1-5)]">
            {source.tags.map((tag) => (
              <Chip
                key={tag}
                variant="tag"
                onClose={() => detachTagFromSource(source.id, tag)}
                closeLabel={`Убрать тег ${formatTagHash(tag)}`}
              >
                {formatTagHash(tag)}
              </Chip>
            ))}
            <div className="inline-flex items-center gap-[var(--space-1)]">
              <TextInput
                aria-label="Добавить тег к источнику"
                value={newTag}
                placeholder="#тег"
                onChange={(event) => setNewTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddTag();
                  }
                }}
                className="h-[var(--tile-24)] w-[var(--tile-52)] min-w-[calc(var(--space-10)*3)] px-[var(--space-2)] text-[length:var(--text-xs)]"
              />
              <Button variant="ghost" size="sm" onClick={handleAddTag}>
                + Тег
              </Button>
            </div>
          </div>
        </div>

        <Field label="Название источника" htmlFor="source-name-input">
          <TextInput
            id="source-name-input"
            value={nameValue}
            onChange={(event) =>
              setSourceDraft(source.id, {
                name: event.target.value,
                previewText: previewValue,
              })
            }
          />
        </Field>

        <Field label="Заметки и аннотация" htmlFor="source-notes-input">
          <Textarea
            id="source-notes-input"
            rows={5}
            value={previewValue}
            placeholder="Добавьте заметки или краткое резюме по источнику…"
            onChange={(event) =>
              setSourceDraft(source.id, {
                name: nameValue,
                previewText: event.target.value,
              })
            }
          />
        </Field>

        {source.sections.length > 0 ? (
          <section
            aria-label="Содержимое источника"
            className="flex flex-col gap-[var(--space-3)] border-t border-line pt-[var(--space-4)]"
          >
            <h3 className="m-0 text-[length:var(--text-sm)] font-semibold text-ink">
              Извлечённые разделы
            </h3>
            {source.sections.map((section) => (
              <article
                key={section.id}
                className="flex flex-col gap-[var(--space-1)] rounded-lg border border-line bg-surface p-[var(--space-3)]"
              >
                <h4 className="m-0 text-[length:var(--text-sm)] font-medium text-ink">
                  {section.heading}
                </h4>
                <p className="m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
                  {section.body}
                </p>
              </article>
            ))}
          </section>
        ) : null}
      </div>
    </div>
  );
}
