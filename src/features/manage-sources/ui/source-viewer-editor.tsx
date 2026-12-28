"use client";

import { useState } from "react";

import { type Source } from "@/entities/source";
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
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/shared/ui/menu";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Switch } from "@/shared/ui/switch";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";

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
  onDeleted: _onDeleted,
}: SourceViewerEditorProps) {
  const { saveSourceEdits, updateSourceMeta, restoreSourceVersion } =
    useSourceMutations();
  const showToast = useToastStore((state) => state.showToast);

  const draftsBySourceId = useManageSourcesStore(
    (state) => state.draftsBySourceId
  );
  const clearSourceDraft = useManageSourcesStore(
    (state) => state.clearSourceDraft
  );

  const [viewMode, setViewMode] = useState<SourceViewMode>("visual");
  const [selectedVersionNum, setSelectedVersionNum] = useState<number | null>(
    null
  );
  const [showDiff, setShowDiff] = useState(true);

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
          </>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col gap-[var(--space-6)] overflow-y-auto px-[max(var(--space-12),calc((100%-var(--column-w))/2))] pt-[var(--space-10)] pb-[var(--space-12)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-5)] max-md:pb-[var(--space-8)]">
        <div className="flex flex-col gap-[var(--space-2-5)]">
          <h1
            id="stoc-title"
            className="m-0 scroll-mt-[var(--space-6)] text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.01em] text-ink"
          >
            {displayTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)] text-subtle">
            <span>{source.meta}</span>
          </div>
        </div>

        {activeVersion === null ? (
          <>
            {source.status === "error" ? (
              <div className="flex items-center gap-[var(--space-3)] rounded-lg border border-danger-tint bg-danger-tint px-[var(--toast-pad-x)] py-[var(--space-3)] max-md:flex-wrap">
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
    </div>
  );
}
