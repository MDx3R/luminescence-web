"use client";

import { useQuery } from "@tanstack/react-query";
import { cva } from "class-variance-authority";
import { useId, useState } from "react";

import { AgentGlyph, type AgentRecord } from "@/entities/agent";
import {
  countSourcesInKnowledgeBase,
  formatTagHash,
  knowledgeBasesQueryOptions,
  sourcesQueryOptions,
} from "@/entities/source";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import {
  useManageAgentsStore,
  type AgentPublishVisibility,
} from "@/features/manage-agents/model/store";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Dialog,
  DialogActionButton,
  DialogContent,
  DialogFooterActions,
  DialogFooterNote,
  DialogSurface,
} from "@/shared/ui/dialog";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { Textarea } from "@/shared/ui/textarea";
import { Tile } from "@/shared/ui/tile";

const VISIBILITY_OPTIONS: readonly {
  value: AgentPublishVisibility;
  label: string;
}[] = [
  { value: "link", label: "По ссылке" },
  { value: "all", label: "В библиотеку" },
];

const DEFAULT_AN_PUBLISH_NOTE =
  "Добавлена проверка источников по ГОСТ Р 7.0.100-2018 и сводная таблица методов.";

interface PublishKnowledgeItem {
  id: string;
  kind: "kb" | "file";
  title: string;
  meta: string;
  ext?: string;
  tags: readonly string[];
}

const publishTagPillVariants = cva(
  "inline-flex h-[var(--tile-24)] cursor-pointer items-center rounded-pill border px-[var(--space-2-5)] text-[length:var(--text-xs)] leading-[var(--leading-none)] font-medium whitespace-nowrap",
  {
    variants: {
      tone: {
        all: "",
        tag: "",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        tone: "all",
        active: true,
        className: "border-ink bg-ink text-on-ink",
      },
      {
        tone: "all",
        active: false,
        className:
          "border-transparent bg-fill text-muted hover:bg-hover hover:text-ink",
      },
      {
        tone: "tag",
        active: true,
        className: "border-tag bg-tag text-on-ink",
      },
      {
        tone: "tag",
        active: false,
        className: "border-transparent bg-tag-tint text-tag hover:border-tag",
      },
    ],
    defaultVariants: { tone: "tag", active: false },
  }
);

export interface AgentPublishDialogProps {
  agent: AgentRecord | null;
}

/**
 * Диалог публикации агента (`AgentPublish.dc.html@37f6649`, `modal-md-w: 480px`):
 * 1) видимость + пояснение, 2) превью карточки агента, 3) базы знаний и источники
 * с фильтром по тегам, 4) примечание к версии.
 */
export function AgentPublishDialog({ agent }: AgentPublishDialogProps) {
  const commentId = useId();
  const publishDialog = useManageAgentsStore((state) => state.publishDialog);
  const closePublishDialog = useManageAgentsStore(
    (state) => state.closePublishDialog
  );
  const setPublishVisibility = useManageAgentsStore(
    (state) => state.setPublishVisibility
  );
  const setPublishAttachKnowledgeBases = useManageAgentsStore(
    (state) => state.setPublishAttachKnowledgeBases
  );
  const togglePublishKbId = useManageAgentsStore(
    (state) => state.togglePublishKbId
  );
  const setPublishChangelog = useManageAgentsStore(
    (state) => state.setPublishChangelog
  );

  const { data: knowledgeBases = [] } = useQuery(knowledgeBasesQueryOptions());
  const { data: allSources = [] } = useQuery(sourcesQueryOptions());
  const { publishAgent } = useAgentMutations();

  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [unselectedFileIds, setUnselectedFileIds] = useState<
    Readonly<Record<string, boolean>>
  >({});
  const [noteTouched, setNoteTouched] = useState(false);

  const isOpen =
    publishDialog.open && agent !== null && publishDialog.agentId === agent.id;

  if (!agent) {
    return null;
  }

  const attachedKbs = knowledgeBases.filter((kb) =>
    agent.kbIds.includes(kb.id)
  );

  // Канонический набор источников «Аналитика литературы» из AgentPublish.dc.html.
  const publishItems: PublishKnowledgeItem[] =
    agent.id === "an"
      ? [
          {
            id: "rag",
            kind: "kb",
            title: "Курсовая по RAG",
            meta: "14 док.",
            tags: [],
          },
          {
            id: "an-file-1",
            kind: "file",
            title: "Систематический обзор RAG-систем.pdf",
            meta: "#препринт",
            ext: "PDF",
            tags: ["#препринт"],
          },
          {
            id: "an-file-2",
            kind: "file",
            title: "ГОСТ Р 7.0.100-2018.pdf",
            meta: "#методичка",
            ext: "PDF",
            tags: ["#методичка"],
          },
        ]
      : [
          ...attachedKbs.map((kb): PublishKnowledgeItem => ({
            id: kb.id,
            kind: "kb",
            title: kb.name,
            meta: `${countSourcesInKnowledgeBase(allSources, kb.id)} док.`,
            tags: [],
          })),
          ...allSources
            .filter((src) =>
              src.kbIds.some((kbId) => agent.kbIds.includes(kbId))
            )
            .slice(0, 4)
            .map((src): PublishKnowledgeItem => {
              const formattedTags = src.tags.map((tag) => formatTagHash(tag));
              return {
                id: `file-${src.id}`,
                kind: "file",
                title: src.name,
                meta: formattedTags[0] ?? src.ext ?? "PDF",
                ext: src.ext ?? "PDF",
                tags: formattedTags,
              };
            }),
        ];

  const availableTags: string[] = [];
  for (const item of publishItems) {
    for (const tag of item.tags) {
      if (!availableTags.includes(tag)) {
        availableTags.push(tag);
      }
    }
  }

  const isItemSelected = (item: PublishKnowledgeItem): boolean => {
    if (item.kind === "kb") {
      return publishDialog.selectedKbIds.includes(item.id);
    }
    return !unselectedFileIds[item.id];
  };

  const toggleItem = (item: PublishKnowledgeItem) => {
    if (item.kind === "kb") {
      togglePublishKbId(item.id);
      return;
    }
    setUnselectedFileIds((prev) => ({
      ...prev,
      [item.id]: !prev[item.id],
    }));
  };

  const visibleItems = activeTag
    ? publishItems.filter(
        (item) => item.kind === "file" && item.tags.includes(activeTag)
      )
    : publishItems;

  const selectedCount = publishItems.filter(isItemSelected).length;

  const isPublished = Boolean(agent.publication);
  const title = isPublished ? "Что видят в библиотеке" : "Опубликовать агента";
  const subtitle =
    publishDialog.visibility === "all"
      ? "Станет доступен в библиотеке"
      : "Увидят только те, у кого есть ссылка";
  const visibilityDescription =
    publishDialog.visibility === "all"
      ? "Агента найдут в библиотеке по названию и категории"
      : "Увидят только те, у кого есть ссылка";
  const submitLabel = isPublished
    ? "Обновить"
    : publishDialog.visibility === "link"
      ? "Опубликовать по ссылке"
      : "Опубликовать";

  const changelogValue =
    !noteTouched && !publishDialog.changelog && agent.id === "an"
      ? DEFAULT_AN_PUBLISH_NOTE
      : publishDialog.changelog;

  function handleClose() {
    setActiveTag(null);
    setUnselectedFileIds({});
    setNoteTouched(false);
    closePublishDialog();
  }

  function handleSubmit() {
    if (!agent) return;
    publishAgent(agent, {
      visibility: publishDialog.visibility,
      attachKnowledgeBases: publishDialog.attachKnowledgeBases,
      selectedKbIds: publishDialog.selectedKbIds,
      changelog: changelogValue,
    });
    handleClose();
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="border-0 bg-transparent p-0 shadow-none">
        <DialogSurface
          variant="publish"
          title={title}
          subtitle={subtitle}
          closable
          onClose={handleClose}
          footer={
            <>
              <DialogFooterNote>
                Память и чаты останутся личными
              </DialogFooterNote>
              <DialogFooterActions>
                <DialogActionButton variant="line" onClick={handleClose}>
                  Отмена
                </DialogActionButton>
                <DialogActionButton variant="fill" onClick={handleSubmit}>
                  {submitLabel}
                </DialogActionButton>
              </DialogFooterActions>
            </>
          }
        >
          <div className="flex flex-col gap-[var(--space-4)] px-[var(--space-5)] pt-[var(--space-1)] pb-[var(--space-4)]">
            <div className="flex flex-col gap-[var(--space-2)]">
              <SegmentedControl
                label="Видимость публикации"
                options={VISIBILITY_OPTIONS}
                value={publishDialog.visibility}
                onValueChange={setPublishVisibility}
              />
              <div className="mt-[var(--space-0-5)] text-[length:var(--text-caption)] leading-[var(--leading-ui)] font-normal text-subtle">
                {visibilityDescription}
              </div>
            </div>

            <div className="flex items-start gap-[var(--space-3)] rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)]">
              <AgentGlyph icon={agent.icon} size="lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-0-5)]">
                <div className="flex min-w-0 items-baseline justify-between gap-[var(--space-2)]">
                  <span className="truncate text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-semibold text-ink">
                    {agent.name}
                  </span>
                </div>
                <p className="m-0 line-clamp-2 text-[length:var(--text-xs)] leading-[var(--leading-normal)] text-muted">
                  {agent.description || "Без описания"}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-[var(--space-2)]">
              <div className="flex items-center justify-between gap-[var(--space-3)]">
                <span className="inline-flex min-w-0 items-baseline gap-[var(--space-2)]">
                  <span className="text-[length:var(--text-sm)] leading-[var(--leading-ui)] font-medium text-ink">
                    Базы знаний и источники
                  </span>
                  {publishDialog.attachKnowledgeBases &&
                  publishItems.length > 0 ? (
                    <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle tabular-nums">
                      {`Выбрано ${selectedCount} из ${publishItems.length}`}
                    </span>
                  ) : null}
                </span>
                <Switch
                  checked={publishDialog.attachKnowledgeBases}
                  aria-label="Приложить знания"
                  onCheckedChange={setPublishAttachKnowledgeBases}
                />
              </div>

              {publishDialog.attachKnowledgeBases && publishItems.length > 0 ? (
                <>
                  {availableTags.length > 0 ? (
                    <div
                      role="group"
                      aria-label="Фильтр по тегам"
                      className="flex min-w-0 flex-wrap items-center gap-[var(--space-1)]"
                    >
                      <button
                        type="button"
                        aria-pressed={activeTag === null}
                        onClick={() => setActiveTag(null)}
                        className={publishTagPillVariants({
                          tone: "all",
                          active: activeTag === null,
                        })}
                      >
                        Все
                      </button>
                      {availableTags.map((tag) => {
                        const active = activeTag === tag;
                        return (
                          <button
                            key={tag}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setActiveTag(active ? null : tag)}
                            className={publishTagPillVariants({
                              tone: "tag",
                              active,
                            })}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="flex max-h-[calc(var(--row-h)*6)] flex-col gap-[var(--space-0-5)] overflow-y-auto rounded-lg border border-line bg-surface p-[var(--space-1-5)]">
                    {visibleItems.map((item) => {
                      const checked = isItemSelected(item);
                      return (
                        <label
                          key={item.id}
                          className="box-border flex h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-ink hover:bg-hover"
                        >
                          <Checkbox
                            checked={checked}
                            onCheckedChange={() => toggleItem(item)}
                          />
                          {item.kind === "kb" ? (
                            <Tile size="sm" tone="cite" icon="database" />
                          ) : (
                            <Tile size="sm" tone="pdf" ext>
                              {item.ext ?? "PDF"}
                            </Tile>
                          )}
                          <span className="min-w-0 flex-1 truncate text-ink">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-[length:var(--text-xs)] text-subtle tabular-nums">
                            {item.meta}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </>
              ) : null}
            </div>

            <div className="flex w-full flex-col gap-[var(--space-1)]">
              <label
                htmlFor={commentId}
                className="flex items-baseline gap-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted"
              >
                <span>Примечание к версии</span>
                <span className="font-normal text-subtle">необязательно</span>
              </label>
              <Textarea
                id={commentId}
                rows={2}
                value={changelogValue}
                placeholder="Что нового или чем полезен агент…"
                className="min-h-[calc(var(--space-8)*2)] resize-none text-[length:var(--text-sm)]"
                onChange={(event) => {
                  setNoteTouched(true);
                  setPublishChangelog(event.target.value);
                }}
              />
            </div>
          </div>
        </DialogSurface>
      </DialogContent>
    </Dialog>
  );
}
