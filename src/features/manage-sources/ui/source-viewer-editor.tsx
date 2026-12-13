"use client";

import { Popover } from "@base-ui/react/popover";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  formatTagHash,
  sourceLibraryQueryOptions,
  type Source,
} from "@/entities/source";
import { useSourceMutations } from "@/features/manage-sources/api/mutations";
import { SourceHeaderTile } from "@/features/manage-sources/lib/source-tiles";
import {
  isSourceDirty,
  useManageSourcesStore,
} from "@/features/manage-sources/model/store";
import { getSourceVersions } from "@/features/manage-sources/model/versions";
import { useSaveShortcut } from "@/shared/lib/use-save-shortcut";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Island,
  IslandChip,
  IslandDivider,
  IslandScope,
  IslandTag,
} from "@/shared/ui/island";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";

import { SourceSettingsDialog } from "./source-settings-dialog";

export type SourceViewMode = "visual" | "source";

export interface SourceViewerEditorProps {
  source: Source;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onDeleted?: () => void;
}

/**
 * Основная рабочая область экрана источника (`Sources.dc.html`):
 * шапка `WorkspaceHeader` (переключатель Визуальный/Markdown, Оглавление, Настройки),
 * прокручиваемое чтение документа (`.src-doc-scroll`) с баннерами статусов и историей версий,
 * и плавающий нижний `Island` с базами/тегами, историей версий, сохранением и меню действий.
 */
export function SourceViewerEditor({
  source,
  sidebarOpen = true,
  onToggleSidebar,
  onDeleted,
}: SourceViewerEditorProps) {
  const { data: library } = useQuery(sourceLibraryQueryOptions());
  const {
    saveSourceEdits,
    deleteSource,
    updateSourceMeta,
    restoreSourceVersion,
  } = useSourceMutations();
  const showToast = useToastStore((state) => state.showToast);

  const draftsBySourceId = useManageSourcesStore(
    (state) => state.draftsBySourceId
  );
  const clearSourceDraft = useManageSourcesStore(
    (state) => state.clearSourceDraft
  );
  const settingsSourceId = useManageSourcesStore(
    (state) => state.settingsSourceId
  );
  const setSettingsSourceId = useManageSourcesStore(
    (state) => state.setSettingsSourceId
  );

  const [viewMode, setViewMode] = useState<SourceViewMode>("visual");
  const [selectedVersionNum, setSelectedVersionNum] = useState<number | null>(
    null
  );
  const [showDiff, setShowDiff] = useState(true);
  const [versionsOpen, setVersionsOpen] = useState(false);

  const draft = draftsBySourceId[source.id];
  const currentName = draft ? draft.name : source.name;
  const currentPreviewText = draft ? draft.previewText : source.previewText;
  const dirty = isSourceDirty(source, draft);

  const handleSave = () => {
    if (!dirty) return;
    saveSourceEdits(source.id, {
      name: currentName,
      previewText: currentPreviewText,
    });
    clearSourceDraft(source.id);
  };

  useSaveShortcut(handleSave);

  const knowledgeBases = library?.knowledgeBases ?? [];
  const attachedKbs = knowledgeBases.filter((kb) =>
    source.kbIds.includes(kb.id)
  );
  const hasChips = attachedKbs.length + source.tags.length > 0;

  const displayTitle = currentName.replace(/\.(pdf|docx|pptx|csv)$/i, "");

  const sections =
    source.sections.length > 0
      ? source.sections
      : source.status === "error"
        ? []
        : source.status === "indexing"
          ? [
              {
                id: "indexing-note",
                heading: "",
                body: "Текст появится здесь, когда закончится индексация. Источник уже можно добавить в чат — ответы подтянутся, как только он будет готов.",
              },
            ]
          : [
              {
                id: "preview",
                heading: "",
                body: currentPreviewText,
              },
            ];

  const markdownContent = sections
    .map((section) =>
      section.heading
        ? `## ${section.heading}\n\n${section.body}`
        : section.body
    )
    .join("\n\n");

  const tocItems = [
    { id: "stoc-title", label: displayTitle, level: 1 as const },
    ...sections
      .filter((section) => Boolean(section.heading))
      .map((section, index) => ({
        id: `stoc-${index}`,
        label: section.heading,
        level: 2 as const,
      })),
  ];

  const versions = getSourceVersions(source);
  const latestVersion = versions[versions.length - 1];
  const activeVersion =
    selectedVersionNum !== null
      ? (versions.find((v) => v.number === selectedVersionNum) ?? null)
      : null;
  const activeVersionIndex = activeVersion
    ? versions.indexOf(activeVersion)
    : -1;
  const prevVersion =
    activeVersionIndex > 0 ? versions[activeVersionIndex - 1] : null;
  const isOlderVersion =
    activeVersion !== null &&
    latestVersion !== undefined &&
    activeVersion.number !== latestVersion.number;
  const renderDiffHighlights = showDiff && prevVersion !== null;

  const scrollToHeading = (targetId: string) => {
    if (viewMode === "source") {
      setViewMode("visual");
    }
    requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const baseSummary =
    attachedKbs.length > 0
      ? attachedKbs.map((kb) => kb.name).join(", ")
      : "Без базы";
  const tagSummary =
    source.tags.length > 1
      ? `${formatTagHash(source.tags[0] ?? "")} +${source.tags.length - 1}`
      : source.tags.length === 1
        ? formatTagHash(source.tags[0] ?? "")
        : "";

  const settingsSource =
    settingsSourceId === source.id
      ? source
      : (library?.sources.find((item) => item.id === settingsSourceId) ?? null);

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
      <WorkspaceHeader
        ariaLabel="Шапка источника"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={onToggleSidebar}
        breadcrumbs={["Источники"]}
        tileSlot={<SourceHeaderTile source={source} />}
        title={currentName}
        savedLabel={dirty ? undefined : "Все правки сохранены"}
        statusSlot={
          dirty ? (
            <span
              data-state="source-unsaved"
              className="flex-none text-[length:var(--text-xs)] font-medium text-wait-ink"
            >
              Не сохранено
            </span>
          ) : undefined
        }
        actions={
          <>
            <SegmentedControl
              label="Вид"
              autoWidth
              value={viewMode}
              onValueChange={(next) => setViewMode(next)}
              itemClassName="w-[var(--seg-h)] flex-none"
              options={[
                {
                  value: "visual",
                  icon: "align-left",
                  label: "Визуальный режим",
                },
                {
                  value: "source",
                  icon: "markdown",
                  label: "Исходный Markdown",
                },
              ]}
            />

            <Menu>
              <MenuTrigger
                render={
                  <IconButton label="Оглавление" tooltip="Оглавление">
                    <Icon name="list" size="md" />
                  </IconButton>
                }
              />
              <MenuContent align="end" className="w-[var(--popover-w)]">
                {tocItems.map((item) => (
                  <MenuItem
                    key={item.id}
                    className={
                      item.level === 2 ? "pl-[var(--space-5)]" : "font-medium"
                    }
                    onClick={() => scrollToHeading(item.id)}
                  >
                    <span className="truncate">{item.label}</span>
                  </MenuItem>
                ))}
              </MenuContent>
            </Menu>

            <IconButton
              label="Настройки источника"
              tooltip="Настройки источника"
              onClick={() => setSettingsSourceId(source.id)}
            >
              <Icon name="sliders-horizontal" size="md" />
            </IconButton>
          </>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-6)] overflow-y-auto px-[max(var(--space-12),calc((100%-var(--column-w))/2))] pt-[var(--space-10)] pb-[calc(var(--space-10)*3)]">
        <div className="flex flex-col gap-[var(--space-2-5)]">
          <h1
            id="stoc-title"
            className="m-0 scroll-mt-[var(--space-6)] text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.01em] text-ink"
          >
            {displayTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)] text-subtle">
            <span>{source.meta}</span>
            {hasChips ? <span aria-hidden="true">·</span> : null}
            {attachedKbs.map((kb) => (
              <Chip
                key={kb.id}
                variant="mention"
                leading={<Icon name="database" size="sm" />}
              >
                {kb.name}
              </Chip>
            ))}
            {source.tags.map((tag) => (
              <Chip key={tag} variant="tag">
                {formatTagHash(tag)}
              </Chip>
            ))}
          </div>
        </div>

        {activeVersion === null ? (
          <>
            {source.status === "error" ? (
              <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-danger-tint bg-danger-tint px-[var(--toast-pad-x)] py-[var(--space-3)]">
                <Icon
                  name="circle-alert"
                  size="lg"
                  className="shrink-0 text-danger"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] font-medium text-ink">
                    Не удалось прочитать файл
                  </span>
                  <span className="text-[length:var(--text-sm)] text-subtle">
                    Скан без текстового слоя: в нём только изображения страниц
                  </span>
                </span>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    updateSourceMeta(source.id, {
                      status: "indexing",
                      indexProgress: 12,
                    })
                  }
                >
                  Распознать текст
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => showToast("Выберите файл для замены")}
                >
                  Заменить файл
                </Button>
              </div>
            ) : null}

            {source.status === "indexing" ? (
              <div className="flex flex-col gap-[var(--space-2)] rounded-lg border border-auto-border bg-auto-surface px-[var(--toast-pad-x)] py-[var(--space-3)]">
                <span className="flex items-baseline gap-[var(--space-2)]">
                  <span className="flex-1 text-[length:var(--text-base)] font-medium text-ink">
                    {source.id === "s11"
                      ? "Распознаём текст на сканах"
                      : "Читаем и индексируем"}
                  </span>
                  <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle tabular-nums">
                    {`${source.indexProgress ?? 46}%`}
                  </span>
                </span>
                <div className="h-[var(--space-1)] overflow-hidden rounded-[var(--space-0-5)] bg-fill">
                  <span
                    className="block h-full rounded-[var(--space-0-5)] bg-chart-1"
                    style={{ width: `${source.indexProgress ?? 46}%` }}
                  />
                </div>
              </div>
            ) : null}

            {viewMode === "visual" ? (
              <div className="flex flex-col gap-[var(--space-3)]">
                {sections.map((section, index) => (
                  <div key={section.id} className="contents">
                    {section.heading ? (
                      <h2
                        id={`stoc-${index}`}
                        className="m-0 scroll-mt-[var(--space-6)] pt-[var(--space-3)] text-[length:var(--text-lg)] leading-[var(--leading-snug)] font-semibold text-ink"
                      >
                        {section.heading}
                      </h2>
                    ) : null}
                    {section.body ? (
                      <p className="m-0 text-[length:var(--text-base)] leading-[var(--leading-relaxed)] text-ink">
                        {section.body}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <pre className="m-0 font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] whitespace-pre-wrap text-ink">
                {markdownContent}
              </pre>
            )}
          </>
        ) : (
          <>
            <div
              className={cn(
                "flex items-center gap-[var(--space-2-5)] rounded-lg border py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--toast-pad-x)]",
                isOlderVersion
                  ? "border-auto-border bg-auto-surface"
                  : "border-line bg-table-head"
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[length:var(--text-base)] font-medium text-ink">
                  {isOlderVersion
                    ? activeVersion.label
                    : `${activeVersion.label} · текущая`}
                </span>
                <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-muted">
                  {`${activeVersion.at}${isOlderVersion ? "" : " · только просмотр"}${
                    showDiff
                      ? prevVersion
                        ? ` · отличия от ${prevVersion.label}`
                        : " · первая версия"
                      : ""
                  }`}
                </span>
              </span>
              <span className="inline-flex items-center gap-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] whitespace-nowrap text-muted">
                Изменения
                <Switch
                  checked={showDiff}
                  aria-label="Подсветить изменения"
                  onCheckedChange={setShowDiff}
                />
              </span>
              <span
                aria-hidden="true"
                className="h-[var(--icon-lg)] w-px bg-line-strong"
              />
              {isOlderVersion ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    restoreSourceVersion(source.id, activeVersion.number);
                    setSelectedVersionNum(null);
                  }}
                >
                  Восстановить
                </Button>
              ) : null}
              <IconButton
                label="Вернуться к текущей версии"
                tooltip="Вернуться к текущей версии"
                onClick={() => setSelectedVersionNum(null)}
              >
                <Icon name="close" size="md" />
              </IconButton>
            </div>

            <div className="flex flex-col gap-[var(--space-3)]">
              {activeVersion.paragraphs.map((segments, pIndex) => (
                <p
                  key={`${activeVersion.label}-${pIndex}`}
                  className="m-0 text-[length:var(--text-base)] leading-[var(--leading-relaxed)] text-ink"
                >
                  {segments
                    .filter(
                      (segment) =>
                        renderDiffHighlights || segment.kind !== "del"
                    )
                    .map((segment, sIndex) => (
                      <span
                        key={`${pIndex}-${sIndex}`}
                        className={cn(
                          renderDiffHighlights &&
                            segment.kind === "add" &&
                            "rounded-xs bg-success-tint text-diff-add",
                          renderDiffHighlights &&
                            segment.kind === "del" &&
                            "rounded-xs bg-diff-del-tint text-diff-del line-through"
                        )}
                      >
                        {segment.text}
                      </span>
                    ))}
                </p>
              ))}
            </div>
          </>
        )}
      </div>

      <Island
        aria-label="Действия с источником"
        className="absolute bottom-[var(--space-4)] left-1/2 -translate-x-1/2 whitespace-nowrap"
      >
        <IslandChip
          onClick={() => setSettingsSourceId(source.id)}
          title="Базы знаний, теги и настройки"
        >
          <span className="flex size-[var(--icon-md)] shrink-0 items-center justify-center">
            <Icon name="database" size="md" className="text-cite" />
          </span>
          {attachedKbs.length > 0 ? (
            <IslandScope>{baseSummary}</IslandScope>
          ) : (
            baseSummary
          )}
          {tagSummary ? <IslandTag>{tagSummary}</IslandTag> : null}
          <Icon name="chevron-down" size="sm" />
        </IslandChip>

        <IslandDivider />

        <Popover.Root open={versionsOpen} onOpenChange={setVersionsOpen}>
          <Popover.Trigger
            render={
              <IconButton
                size="sm"
                label="История версий"
                tooltip="История версий"
                tooltipSide="top"
              >
                <Icon name="clock" size="sm" />
              </IconButton>
            }
          />
          <Popover.Portal>
            <Popover.Positioner
              side="top"
              align="center"
              sideOffset={8}
              className="z-[60]"
            >
              <Popover.Popup
                role="dialog"
                aria-label="Версии"
                className="min-w-[var(--popover-w)] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop outline-none"
              >
                <div className="flex h-[var(--row-h)] items-center border-b border-fill px-[var(--space-3)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                  {`Версии · ${versions.length}`}
                </div>
                <div className="flex max-h-[var(--sidebar-w)] flex-col gap-[var(--space-0-5)] overflow-y-auto p-[var(--space-1)]">
                  {[...versions].reverse().map((version) => {
                    const isCurrent =
                      latestVersion !== undefined &&
                      version.number === latestVersion.number;
                    const isSelected = selectedVersionNum === version.number;
                    return (
                      <button
                        key={version.label}
                        type="button"
                        aria-current={isSelected ? "true" : undefined}
                        onClick={() => {
                          setSelectedVersionNum(version.number);
                          setVersionsOpen(false);
                        }}
                        className={cn(
                          "flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-ink hover:bg-hover",
                          isSelected && "bg-selected"
                        )}
                      >
                        <span className="flex-none text-[length:var(--text-base)] font-medium text-ink tabular-nums">
                          {version.label}
                        </span>
                        {isCurrent ? (
                          <span className="flex-none text-[length:var(--text-sm)] text-muted">
                            текущая
                          </span>
                        ) : null}
                        {version.plus || version.minus ? (
                          <span className="flex-none text-[length:var(--text-sm)] tabular-nums">
                            <span className="text-diff-add">
                              {version.plus}
                            </span>{" "}
                            <span className="text-diff-del">
                              {version.minus}
                            </span>
                          </span>
                        ) : null}
                        <span className="ml-auto flex-none text-[length:var(--text-sm)] text-muted tabular-nums">
                          {version.at}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>

        <IconButton
          size="sm"
          label="Сохранить"
          tooltip={dirty ? "Сохранить · Ctrl + S" : "Нет несохранённых правок"}
          tooltipSide="top"
          disabled={!dirty}
          onClick={handleSave}
        >
          <Icon name="save" size="sm" />
        </IconButton>

        <Menu>
          <MenuTrigger
            render={
              <IconButton size="sm" label="Ещё" tooltip="Ещё" tooltipSide="top">
                <Icon name="ellipsis" size="sm" />
              </IconButton>
            }
          />
          <MenuContent side="top" align="end" className="w-[var(--popover-w)]">
            <MenuItem
              onClick={() =>
                showToast(`Новый чат с источником «${currentName}»`)
              }
            >
              <Icon name="chat" size="md" aria-hidden />
              Спросить в новом чате
            </MenuItem>
            <MenuSeparator />
            {source.kind === "file" ? (
              <MenuItem onClick={() => showToast("Скачивание началось")}>
                <Icon name="download" size="md" aria-hidden />
                Скачать оригинал
              </MenuItem>
            ) : source.kind === "link" ? (
              <MenuItem
                onClick={() => showToast("Проверено · страница не изменилась")}
              >
                <Icon name="rotate-cw" size="md" aria-hidden />
                Проверить обновления сейчас
              </MenuItem>
            ) : (
              <MenuItem onClick={() => showToast("Открыто в папке")}>
                <Icon name="folder" size="md" aria-hidden />
                {source.kind === "chat"
                  ? "Перейти к чату"
                  : "Открыть документ папки"}
              </MenuItem>
            )}
            <MenuItem
              onClick={() =>
                showToast("Источник добавлен в папку «ML-курсовая»")
              }
            >
              <Icon name="folder" size="md" aria-hidden />
              Добавить в папку
            </MenuItem>
            <MenuSeparator />
            <MenuItem
              className="text-danger"
              onClick={() => {
                deleteSource(source.id);
                onDeleted?.();
              }}
            >
              <Icon name="trash-2" size="md" aria-hidden />
              Удалить
            </MenuItem>
          </MenuContent>
        </Menu>
      </Island>

      <SourceSettingsDialog
        source={settingsSource}
        open={Boolean(settingsSource)}
        onClose={() => setSettingsSourceId(null)}
        onDeleted={onDeleted}
      />
    </div>
  );
}
