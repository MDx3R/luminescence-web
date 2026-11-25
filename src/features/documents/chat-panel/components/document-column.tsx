"use client";

import type { ReactNode } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  AgentGlyph,
  PanelAlignIcon,
  PanelCheckIcon,
  PanelChevronDown,
  PanelDocumentIcon,
  PanelEllipsisIcon,
  PanelLeftIcon,
  PanelLinkIcon,
  PanelListIcon,
  PanelMarkdownIcon,
  PanelPlusIcon,
  PanelRightIcon,
  PanelSourcesIcon,
  QuickActionsIcon,
} from "@/features/documents/chat-panel/components/icons";
import {
  CHAPTER_TABLE,
  FOLDER_LEAD_NAME,
  chapterSource,
  type DocumentView,
  type SourceChip,
} from "@/features/documents/chat-panel/model";
import type { FolderDocumentText } from "@/features/documents/model";
import { cn } from "@/lib/utils";

/** Колонка документа: путь, текст без diff, островок выделения и островок папки. */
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
      <header className="flex h-[var(--rail-w)] shrink-0 items-center gap-1 border-b border-hover bg-background px-2.5">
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
          <PanelLeftIcon className="size-[var(--icon-lg)]" />
        </IconButton>
        <p
          className="ml-1 flex min-w-0 items-center truncate text-base"
          title={`Путь внутри папки «${folderName}»`}
        >
          {path.map((part) => (
            <span key={part} className="contents">
              <span className="text-subtle-foreground">{part}</span>
              <span className="mx-2 text-edge" aria-hidden>
                /
              </span>
            </span>
          ))}
          <PanelDocumentIcon className="mr-2 size-[var(--icon-lg)] shrink-0 text-muted-foreground" />
          <span className="truncate font-medium">{fileName}.md</span>
        </p>
        <span
          role="img"
          className="ml-1.5 inline-flex text-success"
          aria-label="Сохранено"
          title="Сохранено"
        >
          <PanelCheckIcon className="size-[var(--icon-md)]" />
        </span>
        <div className="flex-1" />
        <div
          role="radiogroup"
          aria-label="Вид"
          className="inline-flex gap-0.5 rounded-md bg-separator p-0.5"
        >
          <ViewButton
            pressed={view === "visual"}
            label="Визуальный режим"
            onClick={() => onView("visual")}
          >
            <PanelAlignIcon className="size-[var(--icon-md)]" />
          </ViewButton>
          <ViewButton
            pressed={view === "source"}
            label="Исходный Markdown"
            onClick={() => onView("source")}
          >
            <PanelMarkdownIcon className="size-[var(--icon-md)]" />
          </ViewButton>
        </div>
        <IconButton size="md" label="Оглавление" aria-expanded={false}>
          <PanelListIcon className="size-[var(--icon-lg)]" />
        </IconButton>
        <IconButton
          size="md"
          label={rightOpen ? "Скрыть чат папки" : "Показать чат папки"}
          aria-pressed={rightOpen}
          onClick={onToggleRight}
        >
          <PanelRightIcon className="size-[var(--icon-lg)]" />
        </IconButton>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {view === "source" ? (
          <pre className="mx-auto max-w-[680px] px-10 pt-10 pb-40 font-mono text-[15px] leading-[1.6] whitespace-pre-wrap text-foreground">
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
      <FolderIsland folderName={folderName} sources={sources} />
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
        pressed
          ? "bg-surface text-foreground shadow-hairline"
          : "text-muted-foreground"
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
        "absolute top-1 right-full mr-2 h-5 rounded-[var(--radius-xs)] px-1 text-caption font-semibold text-subtle-foreground",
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
      className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-label-blue-soft px-1.5 align-[1px] font-mono text-micro font-medium text-label-blue"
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
      <p className="mb-3.5">
        Большие языковые модели хорошо справляются с генерацией текста, но
        склонны к фактическим ошибкам, когда отвечают «по памяти»{" "}
        <Cite n={1} name={cites[0]} />. Подход retrieval-augmented generation
        дополняет модель поиском по внешним источникам: перед ответом система
        извлекает релевантные фрагменты и передаёт их модели вместе с вопросом{" "}
        <Cite n={2} name={cites[1]} />.
      </p>
      <div className="relative mt-14">
        <p className="mb-3.5">
          <span className="rounded-xs bg-selection shadow-[0_0_0_1px_var(--color-selection)]">
            {fragment}
          </span>{" "}
          Исследования последних лет показывают, что RAG заметно снижает долю
          выдуманных фактов по сравнению с ответами без поиска{" "}
          <Cite n={3} name={cites[2]} />.
        </p>
        <EditingIsland />
      </div>
      <h2 className="group relative mt-6 mb-2 text-doc-h2">
        <LevelMark level={2} />
        1.2 Применение в высшем образовании
      </h2>
      <p className="mb-2">Выделяют три основных сценария использования:</p>
      <ul className="mb-3.5 list-disc pl-[22px]">
        <li>
          ассистент по учебному курсу, отвечающий по материалам дисциплины;
        </li>
        <li>
          помощь в написании курсовых и выпускных работ{" "}
          <Cite n={4} name={cites[3]} />
        </li>
        <li>проверка оформления по стандартам вуза и ГОСТ.</li>
      </ul>
      <p className="mb-1 text-table-title">{CHAPTER_TABLE.title}</p>
      <div
        role="table"
        className="mb-4 border-t border-border-strong text-base"
      >
        <div role="row" className="grid grid-cols-3">
          {CHAPTER_TABLE.head.map((cell) => (
            <div
              key={cell}
              role="columnheader"
              className="border-r border-b border-border-strong bg-inset px-2.5 py-[7px] font-semibold first:border-l"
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
                className="border-r border-b border-border-strong px-2.5 py-[7px] first:border-l"
              >
                {cell}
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
              className="mx-px inline-block h-[18px] w-px translate-y-0.5 bg-foreground"
            />
            <span className="text-subtle-foreground">{completion}</span>
            <kbd className="ml-1.5 inline-flex h-5 items-center rounded-full bg-hover px-[7px] align-[2px] text-ui-meta font-medium text-muted-foreground">
              Tab
            </kbd>
          </>
        ) : null}
      </p>
    </article>
  );
}

function EditingIsland() {
  return (
    <div
      role="toolbar"
      aria-label="Островок редактирования"
      className="absolute bottom-full left-0 z-20 mb-1 flex items-center gap-0.5 rounded-[var(--radius-lg)] border border-border-strong bg-surface p-1 shadow-popover"
    >
      <IconButton size="md" label="Быстрые действия ИИ" aria-expanded={false}>
        <QuickActionsIcon className="size-[var(--icon-lg)]" />
      </IconButton>
      <IconButton size="md" label="Комментарий" aria-expanded={false}>
        <CommentMark />
      </IconButton>
      <Sep />
      <IconButton size="md" label="Вставить блок" aria-expanded={false}>
        <PanelPlusIcon className="size-[var(--icon-lg)]" />
      </IconButton>
      <IconButton size="md" label="тТ, стиль текста" className="w-auto px-1.5">
        <span className="text-ui-row font-medium tracking-tight" aria-hidden>
          <span className="text-caption">т</span>Т
        </span>
        <PanelChevronDown className="size-2.5" aria-hidden />
      </IconButton>
      <Sep />
      <FormatButton label="Жирный · Ctrl + B">B</FormatButton>
      <FormatButton label="Курсив · Ctrl + I" italic>
        I
      </FormatButton>
      <FormatButton label="Подчёркнутый · Ctrl + U" underline>
        U
      </FormatButton>
      <FormatButton label="Зачёркнутый" strike>
        S
      </FormatButton>
      <FormatButton label="Код">{"{}"}</FormatButton>
      <Sep />
      <IconButton size="md" label="Список" className="w-auto px-1.5">
        <PanelListIcon className="size-[var(--icon-lg)]" />
        <PanelChevronDown className="size-2.5" />
      </IconButton>
      <Sep />
      <IconButton size="md" label="Ссылка · Ctrl + K">
        <PanelLinkIcon className="size-[var(--icon-lg)]" />
      </IconButton>
      <IconButton
        size="md"
        label="[1], ссылка на источник"
        className="w-auto px-2"
      >
        <span className="text-ui-meta font-semibold">[1]</span>
      </IconButton>
    </div>
  );
}

function FormatButton({
  label,
  children,
  italic,
  underline,
  strike,
}: {
  label: string;
  children: string;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
}) {
  return (
    <IconButton
      size="md"
      label={label}
      className={cn(
        "text-ui-row font-medium",
        italic && "font-serif italic",
        underline && "underline",
        strike && "line-through"
      )}
    >
      {children}
    </IconButton>
  );
}

function Sep() {
  return <span aria-hidden className="mx-0.5 h-4 w-px bg-hover" />;
}

function CommentMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[var(--icon-lg)]"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--stroke-18)"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.5-4.3A7.5 7.5 0 1 1 20 11.5z" />
    </svg>
  );
}

function FolderIsland({
  folderName,
  sources,
}: {
  folderName: string;
  sources: SourceChip;
}) {
  return (
    <div className="absolute bottom-[18px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-border-strong bg-surface p-1 shadow-popover">
      <button
        type="button"
        className="inline-flex h-[var(--row-h)] items-center gap-1.5 rounded-full pr-2.5 pl-1 text-ui-row font-medium hover:bg-hover"
      >
        <span className="text-accent-ink flex size-5 items-center justify-center rounded-sm bg-accent-tint text-caption font-semibold">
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
        <PanelSourcesIcon className="size-[var(--icon-md)] shrink-0 text-label-blue" />
        <span className="truncate">
          {sources.empty ? (
            "Источники не выбраны"
          ) : (
            <>
              {sources.areas ? (
                <span className="text-label-blue">{sources.areas}</span>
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
        <PanelChevronDown className="size-[var(--icon-sm)] shrink-0 text-subtle-foreground" />
      </button>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={false}
        aria-label={`Оркестратор папки: ${FOLDER_LEAD_NAME}`}
        className="inline-flex h-[var(--row-h)] items-center gap-1.5 rounded-full pr-2.5 pl-1 text-ui-row hover:bg-hover"
      >
        <span className="flex size-5 items-center justify-center rounded-sm bg-accent-soft text-accent">
          <AgentGlyph name="cap" className="size-3" />
        </span>
        <span className="max-w-[150px] truncate">{FOLDER_LEAD_NAME}</span>
        <PanelChevronDown className="size-[var(--icon-sm)] shrink-0 text-subtle-foreground" />
      </button>
      <IconButton
        size="md"
        label="Ещё: автодополнение и экспорт"
        aria-expanded={false}
        className="rounded-full"
      >
        <PanelEllipsisIcon className="size-[var(--icon-md)]" />
      </IconButton>
    </div>
  );
}
