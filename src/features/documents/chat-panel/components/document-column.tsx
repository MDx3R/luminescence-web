"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  CHAPTER_TABLE,
  FOLDER_LEAD_NAME,
  chapterSource,
  glyphIcon,
  showsAgentDiff,
  type DocumentView,
  type SourceChip,
} from "@/features/documents/chat-panel/model";
import {
  changeFaces,
  chapterWaitLabel,
  pendingChangeIds,
  reviewMode,
  reviewPosition,
  type ChangeFace,
} from "@/features/documents/chat-panel/review";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";
import type { FolderDocumentText } from "@/features/documents/model";
import { useAutoDismiss } from "@/lib/use-auto-dismiss";
import { cn } from "@/lib/utils";
import { toastDuration } from "@/stores/toast";

/** Колонка документа. На кадре правок diff стоит в тексте, островок решает их. */
export function DocumentColumn({
  folderName,
  path,
  fileName,
  text,
  view,
  leftOpen,
  rightOpen,
  sources,
  onToggleLeft,
  onToggleRight,
  onView,
}: {
  folderName: string;
  path: readonly string[];
  fileName: string;
  text: FolderDocumentText;
  view: DocumentView;
  leftOpen: boolean;
  rightOpen: boolean;
  sources: SourceChip;
  onToggleLeft: () => void;
  onToggleRight: () => void;
  onView: (view: DocumentView) => void;
}) {
  const chapter = text.documentId === "chapter-1";
  const fragment = text.inlineDemo?.fragment;
  return (
    <section
      aria-label="Редактор документа"
      className="relative flex h-full min-w-0 flex-1 flex-col bg-surface"
    >
      <header className="flex h-[var(--rail-w)] shrink-0 items-center gap-1 border-b border-hover bg-bg px-2.5">
        <IconButton
          size="md"
          label={
            leftOpen
              ? "Скрыть панель · Ctrl + \\"
              : "Показать панель · Ctrl + \\"
          }
          aria-pressed={leftOpen}
          onClick={onToggleLeft}
        >
          <Icon name="panel-left" size="lg" />
        </IconButton>
        <p
          className="text-base ml-1 flex min-w-0 items-center truncate"
          title={`Путь внутри папки «${folderName}»`}
        >
          {path.map((part) => (
            <span key={part} className="contents">
              <span className="text-subtle">{part}</span>
              <span className="mx-2 text-faint" aria-hidden>
                /
              </span>
            </span>
          ))}
          <Icon
            name="document"
            size="lg"
            className="mr-2 shrink-0 text-muted"
          />
          <span className="truncate font-medium">{fileName}.md</span>
        </p>
        {chapter && showsAgentDiff() ? <ChapterMark /> : <SavedMark />}
        <div className="flex-1" />
        <div
          role="radiogroup"
          aria-label="Вид"
          className="inline-flex gap-0.5 rounded-md bg-fill p-0.5"
        >
          <ViewButton
            pressed={view === "visual"}
            label="Визуальный режим"
            onClick={() => onView("visual")}
          >
            <Icon name="align-left" size="md" />
          </ViewButton>
          <ViewButton
            pressed={view === "source"}
            label="Исходный Markdown"
            onClick={() => onView("source")}
          >
            <Icon name="markdown" size="md" />
          </ViewButton>
        </div>
        <IconButton size="md" label="Оглавление" aria-expanded={false}>
          <Icon name="list" size="lg" />
        </IconButton>
        <IconButton
          size="md"
          label={rightOpen ? "Скрыть чат папки" : "Показать чат папки"}
          aria-pressed={rightOpen}
          onClick={onToggleRight}
        >
          <Icon name="panel-right" size="lg" />
        </IconButton>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "source" ? (
          <pre className="mx-auto max-w-[680px] px-10 pt-10 pb-40 font-mono text-[15px] leading-[1.6] whitespace-pre-wrap text-ink">
            {chapter ? chapterSource(text.markdown) : text.markdown}
          </pre>
        ) : chapter && fragment ? (
          <ChapterArticle
            fragment={fragment}
            completion={text.completion}
            cites={text.citations.map((cite) => cite.name)}
          />
        ) : (
          <pre className="mx-auto max-w-[660px] px-10 pt-10 pb-40 font-sans text-doc-body whitespace-pre-wrap">
            {text.markdown}
          </pre>
        )}
      </div>
      {chapter && showsAgentDiff() ? (
        <ReviewDock folderName={folderName} sources={sources} />
      ) : (
        <FolderIsland folderName={folderName} sources={sources} />
      )}
    </section>
  );
}

function ViewButton({
  pressed,
  label,
  onClick,
  children,
}: {
  pressed: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={pressed}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex h-[var(--seg-h)] w-[var(--control-sm)] items-center justify-center rounded-sm",
        pressed ? "bg-surface text-ink shadow-hairline" : "text-muted"
      )}
    >
      {children}
    </button>
  );
}

function LevelMark({ level, current }: { level: 1 | 2; current?: boolean }) {
  return (
    <button
      type="button"
      aria-label={`H${level}`}
      title={`Заголовок ${level} · сменить уровень`}
      className={cn(
        "text-caption absolute top-1 right-full mr-2 h-5 rounded-[var(--radius-xs)] px-1 font-semibold text-subtle",
        current ? "opacity-100" : "opacity-0 group-hover:opacity-100"
      )}
    >
      H{level}
    </button>
  );
}

function Cite({ n, name }: { n: number; name?: string }) {
  return (
    <button
      type="button"
      aria-label={name ? `Источник ${n}: ${name}` : `Источник ${n}`}
      className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-cite-tint px-1.5 align-[1px] font-mono text-mono-sm text-cite"
    >
      [{n}]
    </button>
  );
}

function ChapterArticle({
  fragment,
  completion,
  cites,
}: {
  fragment: string;
  completion?: string;
  cites: readonly string[];
}) {
  const board = useChatPanelStore((state) => state.review);
  const faces = showsAgentDiff() ? changeFaces(board) : [];
  return (
    <article className="mx-auto max-w-[660px] px-10 pt-10 pb-40 text-doc-body">
      <h1 className="group relative mb-[18px] text-doc-title">
        <LevelMark level={1} />
        Глава 1. Обзор литературы
      </h1>
      <h2 className="group relative mt-6 mb-2 text-doc-h2">
        <LevelMark level={2} current />
        1.1 Генерация с извлечением (RAG)
      </h2>
      <p className="relative mb-3.5">
        Большие языковые модели{" "}
        <ChangeSpan face={faces[0]} />
        , но склонны к фактическим ошибкам, когда отвечают «по памяти»{" "}
        <Cite n={1} name={cites[0]} />. Подход retrieval-augmented generation
        дополняет модель поиском по внешним источникам: перед ответом система{" "}
        <ChangeSpan face={faces[1]} /> и передаёт их модели вместе с вопросом{" "}
        <Cite n={2} name={cites[1]} />.
      </p>
      <p className="mb-3.5">
        {fragment} Исследования последних лет показывают, что RAG заметно
        снижает долю выдуманных фактов по сравнению с ответами без поиска{" "}
        <Cite n={3} name={cites[2]} />.
      </p>
      <h2 className="group relative mt-6 mb-2 text-doc-h2">
        <LevelMark level={2} />
        1.2 Применение в высшем образовании
      </h2>
      <p className="mb-2">Выделяют три основных сценария использования:</p>
      <ul className="mb-3.5 list-disc pl-[22px]">
        <li className="relative">
          ассистент по учебному курсу, <ChangeSpan face={faces[2]} />;
        </li>
        <li>
          помощь в написании курсовых и выпускных работ{" "}
          <Cite n={4} name={cites[3]} />
        </li>
        <li>проверка оформления по стандартам вуза и ГОСТ.</li>
      </ul>
      <p className="mb-1 text-table-title">{CHAPTER_TABLE.title}</p>
      <div role="table" className="text-base mb-4 border-t border-line-strong">
        <div role="row" className="grid grid-cols-3">
          {CHAPTER_TABLE.head.map((cell) => (
            <div
              key={cell}
              role="columnheader"
              className="bg-inset border-r border-b border-line-strong px-2.5 py-[7px] font-semibold first:border-l"
            >
              {cell}
            </div>
          ))}
        </div>
        {CHAPTER_TABLE.rows.map((row) => (
          <div key={row[0]} role="row" className="grid grid-cols-3">
            {row.map((cell) => (
              <div
                key={cell}
                role="cell"
                className="border-r border-b border-line-strong px-2.5 py-[7px] first:border-l"
              >
                {cell === "ссылка на страницу" ? (
                  <ChangeSpan face={faces[3]} />
                ) : (
                  cell
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <p>
        При этом остаются открытыми вопросы качества источников и академической
        честности
        {completion ? (
          <>
            <span
              aria-hidden
              className="mx-px inline-block h-[18px] w-px translate-y-0.5 bg-ink"
            />
            <span className="text-subtle">{completion}</span>
            <kbd className="ml-1.5 inline-flex h-5 items-center rounded-full bg-hover px-[7px] align-[2px] text-ui-meta font-medium text-muted">
              Tab
            </kbd>
          </>
        ) : null}
      </p>
    </article>
  );
}

function SavedMark() {
  return (
    <span
      role="img"
      className="ml-1.5 inline-flex text-success"
      aria-label="Сохранено"
      title="Сохранено"
    >
      <Icon name="check" size="md" />
    </span>
  );
}

function ChapterMark() {
  const board = useChatPanelStore((state) => state.review);
  const pending = pendingChangeIds(board).length;
  if (pending === 0) return <SavedMark />;
  const label = chapterWaitLabel(board);
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="ml-0.5 inline-flex size-[var(--status)] items-center justify-center"
    >
      <span className="size-1.5 rounded-full bg-wait" />
    </span>
  );
}

function ChangeSpan({ face }: { face: ChangeFace | undefined }) {
  const clean = useChatPanelStore((state) => state.review.clean);
  const focusReview = useChatPanelStore((state) => state.focusReview);
  const acceptReview = useChatPanelStore((state) => state.acceptReview);
  const rejectReview = useChatPanelStore((state) => state.rejectReview);
  if (!face) return null;
  if (!face.pending) return <span>{face.final}</span>;
  return (
    <span
      role="group"
      aria-label="Правка агента"
      data-current={face.current ? "true" : undefined}
      onClick={() => focusReview(face.id)}
      className="group relative cursor-pointer rounded-xs"
    >
      <span
        className={cn(
          "absolute bottom-full -left-1 z-[25] hidden pb-1.5 group-hover:block",
          face.current && !clean && "block"
        )}
      >
        <span className="border-line-strong shadow-pop flex gap-0.5 rounded-full border bg-surface p-1">
          <IconButton
            label="Принять правку"
            tooltip="Принять"
            tooltipSide="top"
            size="md"
            className="rounded-full text-success hover:text-success"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              acceptReview(face.id);
            }}
          >
            <Icon name="check" size="md" />
          </IconButton>
          <IconButton
            label="Отклонить правку"
            tooltip="Отклонить"
            tooltipSide="top"
            size="md"
            className="rounded-full text-diff-del hover:text-diff-del"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              rejectReview(face.id);
            }}
          >
            <Icon name="close" size="md" />
          </IconButton>
        </span>
      </span>
      {face.prefix}
      {clean ? null : (
        <del className="rounded-xs bg-diff-del-tint px-0.5 text-diff-del line-through decoration-diff-del/50">
          {face.deleted}
        </del>
      )}
      {face.prefix ? " " : null}
      <ins
        className={cn(
          "rounded-xs no-underline",
          clean ? "text-inherit" : "bg-success-tint px-0.5 text-diff-add"
        )}
      >
        {face.inserted}
      </ins>
    </span>
  );
}

function ReviewDock({
  folderName,
  sources,
}: {
  folderName: string;
  sources: SourceChip;
}) {
  const board = useChatPanelStore((state) => state.review);
  const mode = reviewMode(board);
  return (
    <>
      <ReviewToast />
      {mode === "folder" ? (
        <FolderIsland folderName={folderName} sources={sources} />
      ) : (
        <ReviewIsland mode={mode} />
      )}
    </>
  );
}

function ReviewToast() {
  const toast = useChatPanelStore((state) => state.reviewToast);
  const dismiss = useChatPanelStore((state) => state.dismissReviewToast);
  const undo = useChatPanelStore((state) => state.undoReview);
  useAutoDismiss(
    toast,
    dismiss,
    toastDuration("bottom", Boolean(toast?.undo))
  );
  if (!toast) return null;
  return (
    <div
      role="status"
      className="absolute bottom-[calc(18px+var(--space-10)+var(--space-2))] left-1/2 z-[35] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-ink px-3.5 py-2 text-ui-row whitespace-nowrap text-on-ink shadow-pop"
    >
      {toast.text}
      {toast.undo ? (
        <button
          type="button"
          onClick={undo}
          className="cursor-pointer rounded-md px-1.5 font-medium"
        >
          Отменить
        </button>
      ) : null}
    </div>
  );
}

function ReviewIsland({ mode }: { mode: "pending" | "next" }) {
  const board = useChatPanelStore((state) => state.review);
  const stepReview = useChatPanelStore((state) => state.stepReview);
  const toggleClean = useChatPanelStore((state) => state.toggleReviewClean);
  const acceptChapter = useChatPanelStore((state) => state.acceptChapter);
  const rejectChapter = useChatPanelStore((state) => state.rejectChapter);
  const openNotes = useChatPanelStore((state) => state.openNotesReview);
  const cleanLabel = board.clean ? "Показать пометки" : "Показать без пометок";
  return (
    <div className="absolute bottom-[18px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-line-strong bg-surface p-1 text-ui-row whitespace-nowrap shadow-pop">
      <span className="inline-flex h-[var(--control-sm)] items-center gap-1.5 rounded-full pr-2.5 pl-[5px] font-medium">
        <span className="flex size-5 items-center justify-center rounded-sm bg-accent-tint text-accent">
          <Icon name={glyphIcon.cap} size="sm" />
        </span>
        {FOLDER_LEAD_NAME}
      </span>
      {mode === "pending" ? (
        <>
          <IslandSep />
          <IconButton
            label="Предыдущая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => stepReview(-1)}
          >
            <Icon name="chevron-left" size="md" />
          </IconButton>
          <span className="min-w-11 text-center text-muted tabular-nums">
            {reviewPosition(board)}
          </span>
          <IconButton
            label="Следующая правка"
            tooltipSide="top"
            size="md"
            className="rounded-full"
            onClick={() => stepReview(1)}
          >
            <Icon name="chevron-right" size="md" />
          </IconButton>
          <IconButton
            label={cleanLabel}
            tooltipSide="top"
            size="md"
            active={board.clean}
            aria-pressed={board.clean}
            className="rounded-full"
            onClick={toggleClean}
          >
            <Icon name={board.clean ? "eye-off" : "eye"} size="md" />
          </IconButton>
          <IslandSep />
          <button
            type="button"
            onClick={rejectChapter}
            className="h-[var(--control-sm)] cursor-pointer rounded-full px-2.5 hover:bg-hover"
          >
            Отклонить все
          </button>
          <button
            type="button"
            onClick={acceptChapter}
            className="h-[var(--control-sm)] cursor-pointer rounded-full bg-ink px-3 font-medium text-on-ink"
          >
            Принять все
          </button>
        </>
      ) : (
        <>
          <span className="inline-flex items-center gap-1.5 px-2 text-success">
            <Icon name="check" size="md" aria-hidden />
            Файл проверен
          </span>
          <button
            type="button"
            onClick={openNotes}
            className="inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-1 rounded-full bg-ink px-3 font-medium text-on-ink"
          >
            Следующий файл
            <Icon name="chevron-right" size="sm" aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}

function IslandSep() {
  return <span aria-hidden className="mx-0.5 h-[18px] w-px bg-hover" />;
}

function Sep() {
  return <span aria-hidden className="mx-0.5 h-4 w-px bg-hover" />;
}

function FolderIsland({
  folderName,
  sources,
}: {
  folderName: string;
  sources: SourceChip;
}) {
  return (
    <div className="absolute bottom-[18px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-line-strong bg-surface p-1 shadow-pop">
      <button
        type="button"
        className="inline-flex h-[var(--row-h)] items-center gap-1.5 rounded-full pr-2.5 pl-1 text-ui-row font-medium hover:bg-hover"
      >
        <span className="text-caption flex size-5 items-center justify-center rounded-sm bg-accent-tint font-semibold text-accent-ink">
          {folderName.slice(0, 1)}
        </span>
        {folderName}
        <span className="sr-only">, настройки папки</span>
      </button>
      <Sep />
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={false}
        aria-label={
          sources.empty
            ? "Источники не выбраны"
            : `${sources.areas} ${sources.tags}`.trim()
        }
        className="inline-flex h-[var(--row-h)] max-w-[180px] items-center gap-1.5 rounded-full px-2.5 text-ui-row hover:bg-hover"
      >
        <Icon name="sources" size="md" className="shrink-0 text-cite" />
        <span className="truncate">
          {sources.empty ? (
            "Источники не выбраны"
          ) : (
            <>
              {sources.areas ? (
                <span className="text-cite">{sources.areas}</span>
              ) : null}
              {sources.tags ? (
                <span className="text-accent-ink">
                  {sources.areas ? " " : ""}
                  {sources.tags}
                </span>
              ) : null}
            </>
          )}
        </span>
        <Icon name="chevron-down" size="sm" className="shrink-0 text-subtle" />
      </button>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={false}
        aria-label={`Оркестратор папки: ${FOLDER_LEAD_NAME}`}
        className="inline-flex h-[var(--row-h)] items-center gap-1.5 rounded-full pr-2.5 pl-1 text-ui-row hover:bg-hover"
      >
        <span className="flex size-5 items-center justify-center rounded-sm bg-accent-tint text-accent">
          <Icon name={glyphIcon.cap} size="sm" />
        </span>
        <span className="max-w-[150px] truncate">{FOLDER_LEAD_NAME}</span>
        <Icon name="chevron-down" size="sm" className="shrink-0 text-subtle" />
      </button>
      <IconButton
        size="md"
        label="Ещё: автодополнение и экспорт"
        aria-expanded={false}
        className="rounded-full"
      >
        <Icon name="ellipsis" size="md" />
      </IconButton>
    </div>
  );
}
