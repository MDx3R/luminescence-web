"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import {
  addCommentThread,
  Comment,
  Document,
  DocumentCitationBadge,
  type DocumentCommentThread,
  type DocumentEditSuggestion,
  documentKeys,
  type DocumentRecord,
  type DocumentSummary,
  DocumentTable,
  EditingIsland,
  EditingIslandButton,
  replyToCommentThread,
  ReviewIsland,
  streamDocumentAutocompleteRemote,
  streamDocumentInlineRemote,
  toDocumentSummary,
  updateDocumentRemote,
} from "@/entities/document";
import {
  type AvailableCommentAgent,
  buildMockAgentCommentReply,
  createUserCommentThread,
  extractAgentMention,
} from "@/features/edit-document/model/comments";
import { useEditDocumentStore } from "@/features/edit-document/model/store";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IslandDivider } from "@/shared/ui/island";
import { Kbd } from "@/shared/ui/kbd";
import { MenuSurface } from "@/shared/ui/menu";
import { Tile } from "@/shared/ui/tile";

export interface DocumentEditorProps {
  document: DocumentRecord;
  /** Режим отображения документа: визуальный или исходный Markdown. */
  viewMode?: "visual" | "source";
  /** Включено ли автодополнение в настройках текущей папки. */
  autocompleteEnabled?: boolean;
  /** Активен ли режим разбора правок агента (`Edits.dc.html`). */
  reviewMode?: boolean;
  /** Правки агента в текущем документе (передаются из DocumentWorkspace). */
  edits?: readonly DocumentEditSuggestion[];
  /** Идентификатор текущей сфокусированной правки. */
  activeEditId?: string | null;
  /** Режим «без пометок» — скрывает `<del>` и подсветку `<ins>`. */
  cleanView?: boolean;
  onSelectEdit?: (editId: string) => void;
  onAcceptEdit?: (editId: string) => void;
  onRejectEdit?: (editId: string) => void;
  /** Список доступных агентов папки для автоопределения `@упоминаний` в комментариях. */
  availableAgents?: readonly AvailableCommentAgent[];
  className?: string;
}

type IslandPopoverKind = "none" | "ai" | "comment" | "plus" | "style" | "list";
type TextStyleId = "p" | "h1" | "h2" | "h3" | "quote" | "code";
type ListStyleId = "" | "ul" | "ol" | "todo";
type InlineFormatId = "bold" | "italic" | "underline" | "strike" | "code";

interface InsertedBlock {
  id: string;
  kind: "table" | "list" | "code" | "quote" | "hr";
}

const SELECTED_PASSAGE =
  "В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст.";

const GHOST_COMPLETION =
  ": как отличить собственный вклад студента от текста, предложенного моделью, и как ссылаться на ответы агента";

const INLINE_FORMAT_BUTTONS: readonly {
  label: string;
  tip: string;
  format: InlineFormatId;
}[] = [
  { label: "B", tip: "Жирный · Ctrl+B", format: "bold" },
  { label: "I", tip: "Курсив · Ctrl+I", format: "italic" },
  { label: "U", tip: "Подчёркнутый · Ctrl+U", format: "underline" },
  { label: "S", tip: "Зачёркнутый", format: "strike" },
  { label: "{}", tip: "Код", format: "code" },
];

const AI_QUICK_ACTIONS: readonly {
  id: string;
  icon: IconName;
  label: string;
  transform: (text: string) => string;
}[] = [
  {
    id: "polish",
    icon: "sparkles",
    label: "Улучшить академический стиль",
    transform: () =>
      "В академической среде это принципиально важно: студентам требуются верифицируемые ответы со ссылками на первоисточники, а не лишь правдоподобные формулировки.",
  },
  {
    id: "shorten",
    icon: "align-left",
    label: "Сократить фрагмент",
    transform: () =>
      "В образовании это критично: студентам нужны проверяемые ответы со ссылками на источники.",
  },
  {
    id: "expand",
    icon: "book",
    label: "Добавить аргумент из обзора",
    transform: () =>
      "В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст; по данным обзоров 2024–2026 гг. это повышает доверие преподавателей к ИИ-ассистентам.",
  },
];

const TEXT_STYLE_OPTIONS: readonly {
  id: TextStyleId;
  icon: IconName;
  label: string;
  meta: string;
}[] = [
  { id: "p", icon: "align-left", label: "Обычный текст", meta: "Текст" },
  { id: "h1", icon: "type", label: "Заголовок 1", meta: "H1" },
  { id: "h2", icon: "type", label: "Заголовок 2", meta: "H2" },
  { id: "h3", icon: "type", label: "Заголовок 3", meta: "H3" },
  { id: "quote", icon: "quote", label: "Цитата", meta: ">" },
  { id: "code", icon: "code", label: "Блок кода", meta: "</>" },
];

const LIST_STYLE_OPTIONS: readonly {
  id: Exclude<ListStyleId, "">;
  icon: IconName;
  label: string;
  meta: string;
}[] = [
  { id: "ul", icon: "list", label: "Маркированный список", meta: "-" },
  {
    id: "ol",
    icon: "arrow-down-1-0",
    label: "Нумерованный список",
    meta: "1.",
  },
  { id: "todo", icon: "check", label: "Чек-лист", meta: "- [ ]" },
];

const INSERT_BLOCK_OPTIONS: readonly {
  kind: InsertedBlock["kind"];
  icon: IconName;
  label: string;
  meta: string;
}[] = [
  { kind: "table", icon: "layout-grid", label: "Таблица", meta: "| |" },
  { kind: "list", icon: "list", label: "Список", meta: "-" },
  { kind: "code", icon: "code", label: "Блок кода", meta: "```" },
  { kind: "quote", icon: "quote", label: "Цитата", meta: ">" },
];

function HeadingWithGutter({
  level,
  id,
  children,
}: {
  level: 1 | 2;
  id?: string;
  children: string;
}) {
  const Tag = level === 1 ? "h1" : "h2";
  return (
    <Tag id={id} className="relative">
      <span
        aria-hidden="true"
        className={cn(
          "absolute right-full mr-[var(--space-2)] h-[var(--status)] px-[var(--space-1)] font-sans text-[length:var(--text-xs)] leading-[var(--status)] font-semibold text-subtle max-md:hidden",
          level === 1 ? "top-[var(--space-1-5)]" : "top-[var(--space-0-5)]"
        )}
      >
        {`H${level}`}
      </span>
      {children}
    </Tag>
  );
}

function InlineEditSpan({
  edit,
  fallbackText,
  active,
  cleanView,
  spaceBetween = false,
  onSelect,
  onAccept,
  onReject,
}: {
  edit?: DocumentEditSuggestion;
  fallbackText: string;
  active: boolean;
  cleanView: boolean;
  spaceBetween?: boolean;
  onSelect?: (editId: string) => void;
  onAccept?: (editId: string) => void;
  onReject?: (editId: string) => void;
}) {
  if (!edit) {
    return <>{fallbackText}</>;
  }

  if (edit.status === "accepted") {
    return <span>{edit.inserted}</span>;
  }

  if (edit.status === "rejected") {
    return <span>{edit.deleted}</span>;
  }

  if (cleanView) {
    return (
      <span
        role="group"
        aria-label="Правка агента"
        tabIndex={0}
        onClick={() => onSelect?.(edit.id)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect?.(edit.id);
          }
        }}
        className="group relative cursor-pointer rounded-xs focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent"
      >
        <span className="absolute bottom-full -left-[var(--space-1)] z-20 hidden pb-[var(--space-1-5)] group-focus-within:inline-block group-hover:inline-block">
          <ReviewIsland
            mode="above-edit"
            onAccept={() => onAccept?.(edit.id)}
            onReject={() => onReject?.(edit.id)}
          />
        </span>
        <ins className="bg-transparent text-inherit no-underline">
          {edit.inserted}
        </ins>
      </span>
    );
  }

  return (
    <span
      role="group"
      aria-label="Правка агента"
      tabIndex={0}
      onClick={() => onSelect?.(edit.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect?.(edit.id);
        }
      }}
      className={cn(
        "group relative cursor-pointer rounded-xs focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent",
        active && "shadow-[0_0_0_var(--focus-ring)_var(--ai-line)]"
      )}
    >
      <span
        className={cn(
          "absolute bottom-full -left-[var(--space-1)] z-20 pb-[var(--space-1-5)]",
          active
            ? "inline-block"
            : "hidden group-focus-within:inline-block group-hover:inline-block"
        )}
      >
        <ReviewIsland
          mode="above-edit"
          onAccept={() => onAccept?.(edit.id)}
          onReject={() => onReject?.(edit.id)}
        />
      </span>
      <del className="rounded-xs bg-diff-del-tint px-[var(--space-0-5)] text-diff-del line-through decoration-diff-del">
        {edit.deleted}
      </del>
      {spaceBetween ? " " : null}
      <ins className="rounded-xs bg-success-tint px-[var(--space-0-5)] text-diff-add no-underline">
        {edit.inserted}
      </ins>
    </span>
  );
}

/**
 * Поверхность редактора документа (`MvpWorkspace.dc.html`):
 * чистая вёрстка `Luminescence.Document`, живое редактирование текста и Markdown,
 * полнофункциональный `EditingIsland` с дропдаунами стилей/списков/вставки/ИИ,
 * интерактивное автодополнение (`Tab` / `Esc`) и навигация по цитатам `[n]`.
 */
export function DocumentEditor({
  document,
  viewMode = "visual",
  autocompleteEnabled = true,
  reviewMode = false,
  edits = [],
  activeEditId = null,
  cleanView = false,
  onSelectEdit,
  onAcceptEdit,
  onRejectEdit,
  availableAgents = [],
  className,
}: DocumentEditorProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const composeDraft = useEditDocumentStore((state) => state.composeDraft);
  const setComposeDraft = useEditDocumentStore(
    (state) => state.setComposeDraft
  );
  const cancelCompose = useEditDocumentStore((state) => state.cancelCompose);
  const replyDrafts = useEditDocumentStore((state) => state.replyDrafts);
  const setReplyDraft = useEditDocumentStore((state) => state.setReplyDraft);
  const clearReplyDraft = useEditDocumentStore(
    (state) => state.clearReplyDraft
  );

  // В артборде MvpWorkspace выделение и EditingIsland открыты на втором абзаце.
  const [inlineMenuOpen, setInlineMenuOpen] = useState(!reviewMode);
  const [activePopover, setActivePopover] = useState<IslandPopoverKind>("none");
  const [passageText, setPassageText] = useState(SELECTED_PASSAGE);
  const [passageStyle, setPassageStyle] = useState<TextStyleId>("p");
  const [passageList, setPassageList] = useState<ListStyleId>("");
  const [activeFormats, setActiveFormats] = useState<
    ReadonlySet<InlineFormatId>
  >(() => new Set());
  const [passageLinked, setPassageLinked] = useState(false);
  const [extraCitationCount, setExtraCitationCount] = useState(0);
  const [insertedBlocks, setInsertedBlocks] = useState<InsertedBlock[]>([]);
  const [ghostState, setGhostState] = useState<
    "idle" | "accepted" | "dismissed"
  >("idle");
  const [threadOpen, setThreadOpen] = useState(false);
  const [userThreads, setUserThreads] = useState<DocumentCommentThread[]>([]);
  const [freeDraft, setFreeDraft] = useState(document.markdown);

  const updateDocumentCache = useCallback(
    (updater: (prev: DocumentRecord) => DocumentRecord) => {
      queryClient.setQueryData<DocumentRecord | null>(
        documentKeys.detail(document.id),
        (prev) => {
          const base = prev ?? document;
          const next = updater(base);
          const summary = toDocumentSummary(next);
          queryClient.setQueryData<DocumentSummary[]>(
            documentKeys.lists(),
            (list) =>
              list
                ? list.map((item) => (item.id === summary.id ? summary : item))
                : list
          );
          return next;
        }
      );
    },
    [document, queryClient]
  );

  const acceptGhostCompletion = useCallback(() => {
    setGhostState("accepted");
    const nextMarkdown = `${document.markdown}\n\nПри этом остаются открытыми вопросы качества источников и академической честности${GHOST_COMPLETION}.`;
    updateDocumentCache((prev) => ({
      ...prev,
      markdown: nextMarkdown,
      updatedAt: getNow(),
    }));
    if (
      isApiEnabled() &&
      document.folderId &&
      isUuid(document.folderId) &&
      isUuid(document.id)
    ) {
      void updateDocumentRemote(document.folderId, document.id, {
        markdown: nextMarkdown,
      }).catch(() => {
        showToast("Не удалось сохранить документ на сервере");
      });
    }
    showToast("Автодополнение принято", {
      label: "Отменить",
      onSelect: () => setGhostState("idle"),
    });
  }, [
    document.folderId,
    document.id,
    document.markdown,
    showToast,
    updateDocumentCache,
  ]);

  // Клавиатурное управление автодополнением (Tab принять / Esc скрыть) и закрытие дропдаунов.
  useEffect(() => {
    if (reviewMode || viewMode !== "visual") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const isInputFocused =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.closest('[role="dialog"]') !== null);

      if (event.key === "Escape") {
        if (activePopover !== "none") {
          event.preventDefault();
          setActivePopover("none");
          return;
        }
        if (
          !isInputFocused &&
          document.id === "chapter-1" &&
          autocompleteEnabled &&
          ghostState === "idle"
        ) {
          event.preventDefault();
          setGhostState("dismissed");
          showToast("Подсказка скрыта");
        }
        return;
      }

      if (
        event.key === "Tab" &&
        !isInputFocused &&
        document.id === "chapter-1" &&
        autocompleteEnabled &&
        ghostState === "idle"
      ) {
        event.preventDefault();
        acceptGhostCompletion();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    acceptGhostCompletion,
    activePopover,
    autocompleteEnabled,
    document.id,
    ghostState,
    reviewMode,
    showToast,
    viewMode,
  ]);

  const toggleFormat = (format: InlineFormatId, tip: string) => {
    setActiveFormats((prev) => {
      const next = new Set(prev);
      if (next.has(format)) {
        next.delete(format);
      } else {
        next.add(format);
      }
      return next;
    });
    showToast(tip.split(" · ")[0] ?? tip);
  };

  const handleInsertBlock = (kind: InsertedBlock["kind"], label: string) => {
    const id = `blk-${insertedBlocks.length + 1}`;
    setInsertedBlocks((prev) => [...prev, { id, kind }]);
    setActivePopover("none");
    showToast(`Вставлен блок: ${label}`);
  };

  const handleNavigateCitation = (index: number) => {
    const citation = document.citations.find((c) => c.index === index);
    if (citation) {
      router.push(routes.source(citation.sourceId));
      return;
    }
    router.push(routes.source("s1"));
  };

  const handleCreateComment = () => {
    if (!composeDraft.trim()) return;
    const timestamp = getNow();
    const threadId = `comment-${document.id}-${userThreads.length + 1}`;
    const thread = createUserCommentThread({
      id: threadId,
      messageId: `${threadId}-m1`,
      quote: passageText,
      anchorFrom: 0,
      anchorTo: passageText.length,
      rawText: composeDraft,
      agents: availableAgents,
    });

    let nextThread = thread;
    if (thread.agent) {
      const reply = buildMockAgentCommentReply({
        id: `${threadId}-agent-reply`,
        agentName: thread.agent.name,
        agentInitial: thread.agent.initial,
        agentTone: thread.agent.tone,
        quote: thread.quote,
        prompt: thread.messages[0]?.text ?? "",
      });
      nextThread = {
        ...thread,
        status: "unread",
        messages: [...thread.messages, reply],
      };
      showToast(`${thread.agent.name} ответил в комментарии`);
    } else {
      showToast("Комментарий добавлен");
    }

    setUserThreads((prev) => [...prev, nextThread]);
    updateDocumentCache((prev) => ({
      ...addCommentThread(prev, nextThread),
      updatedAt: timestamp,
    }));
    cancelCompose();
    setActivePopover("none");
    setInlineMenuOpen(false);
    setThreadOpen(true);
  };

  const handleReplySubmit = (thread: DocumentCommentThread) => {
    const draft = (replyDrafts[thread.id] ?? "").trim();
    if (!draft) return;

    const parsed = extractAgentMention(draft, availableAgents);
    const userMsg = {
      id: `${thread.id}-m-${thread.messages.length + 1}`,
      author: "Вы",
      authorInitial: "Д",
      authorTone: "folder" as const,
      time: "сейчас",
      mention: parsed.mention,
      text: parsed.body || draft,
    };

    setUserThreads((prev) =>
      prev.map((item) =>
        item.id === thread.id
          ? { ...item, messages: [...item.messages, userMsg] }
          : item
      )
    );
    updateDocumentCache((prev) =>
      replyToCommentThread(prev, thread.id, userMsg, "default")
    );
    clearReplyDraft(thread.id);
  };

  if (viewMode === "source") {
    return (
      <div className={cn("min-h-0 flex-1 overflow-y-auto", className)}>
        <div className="mx-auto box-border w-[min(100%,var(--doc-w))] px-[var(--space-6)] pt-[var(--space-10)] pb-[calc(var(--space-12)*2)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-5)]">
          <textarea
            aria-label="Исходный Markdown документа"
            value={freeDraft}
            onChange={(event) => {
              const nextMd = event.target.value;
              setFreeDraft(nextMd);
              updateDocumentCache((prev) => ({
                ...prev,
                markdown: nextMd,
                updatedAt: getNow(),
              }));
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Tab" &&
                isApiEnabled() &&
                autocompleteEnabled &&
                document.folderId &&
                isUuid(document.folderId) &&
                isUuid(document.id)
              ) {
                event.preventDefault();
                const cursor = event.currentTarget.selectionStart;
                const before = freeDraft.slice(0, cursor);
                const after = freeDraft.slice(cursor);
                const folderId = document.folderId;
                const docId = document.id;
                void streamDocumentAutocompleteRemote(
                  folderId,
                  docId,
                  {
                    text_before_cursor: before,
                    text_after_cursor: after,
                  },
                  (_event, accumulated) => {
                    const merged = `${before}${accumulated}${after}`;
                    setFreeDraft(merged);
                    updateDocumentCache((prev) => ({
                      ...prev,
                      markdown: merged,
                      updatedAt: getNow(),
                    }));
                  }
                )
                  .then((completion) => {
                    if (!completion) return;
                    const merged = `${before}${completion}${after}`;
                    void updateDocumentRemote(folderId, docId, {
                      markdown: merged,
                    }).catch(() => undefined);
                  })
                  .catch(() => {
                    showToast("Не удалось получить автодополнение от сервера");
                  });
              }
            }}
            onBlur={() => {
              if (
                isApiEnabled() &&
                document.folderId &&
                isUuid(document.folderId) &&
                isUuid(document.id)
              ) {
                void updateDocumentRemote(document.folderId, document.id, {
                  markdown: freeDraft,
                }).catch(() => {
                  showToast("Не удалось сохранить документ на сервере");
                });
              }
            }}
            rows={26}
            className="w-full resize-none border-0 bg-transparent p-0 font-mono text-[length:var(--text-mono)] leading-[var(--leading-relaxed)] text-ink outline-none"
          />
        </div>
      </div>
    );
  }

  const isChapterOne = document.id === "chapter-1";
  const editById = new Map(edits.map((item) => [item.id, item]));
  const c1 = editById.get("c1");
  const c2 = editById.get("c2");
  const c3 = editById.get("c3");
  const c4 = editById.get("c4");

  const hasP1Pending =
    reviewMode &&
    !cleanView &&
    (c1?.status === "pending" || c2?.status === "pending");
  const hasL1Pending = reviewMode && !cleanView && c3?.status === "pending";
  const hasC4Pending = reviewMode && c4?.status === "pending";

  const showEditingIsland = !reviewMode && inlineMenuOpen;
  const activeThread = userThreads[userThreads.length - 1];

  const passageClassName = cn(
    !reviewMode && "cursor-text outline-none",
    showEditingIsland && "rounded-xs bg-selection outline outline-selection",
    activeFormats.has("bold") && "font-semibold",
    activeFormats.has("italic") && "italic",
    activeFormats.has("underline") && "underline",
    activeFormats.has("strike") && "line-through",
    activeFormats.has("code") &&
      "rounded-xs bg-fill px-[var(--space-1)] font-mono text-[length:var(--text-sm)]",
    passageLinked && "text-cite underline decoration-cite",
    passageStyle === "h1" && "text-[length:var(--text-2xl)] font-semibold",
    passageStyle === "h2" && "text-[length:var(--text-lg)] font-semibold",
    passageStyle === "h3" && "text-[length:var(--text-base)] font-semibold",
    passageStyle === "quote" &&
      "block border-l-[length:var(--gutter-w)] border-accent pl-[var(--space-3)] text-muted italic",
    passageStyle === "code" &&
      "block rounded-sm bg-fill p-[var(--space-2-5)] font-mono text-[length:var(--text-sm)]"
  );

  return (
    <div className={cn("min-h-0 flex-1 overflow-y-auto", className)}>
      <Document
        className={cn(
          "doc-page mx-auto pt-[var(--space-10)] max-md:pt-[var(--space-5)]",
          reviewMode
            ? "box-content w-auto max-w-[var(--column-w)] px-[var(--space-10)] pb-[calc(var(--space-12)*3+var(--space-4))] max-md:box-border max-md:w-full max-md:px-[var(--space-4)] [&_p]:my-[var(--space-4)] [&_ul]:my-[var(--space-4)]"
            : "w-[min(100%,var(--doc-w))] px-[var(--space-6)] pb-[var(--space-12)] max-md:px-[var(--space-4)] max-md:pb-[calc(var(--space-12)*2)]"
        )}
      >
        {isChapterOne ? (
          <>
            <HeadingWithGutter id="toc-h1" level={1}>
              Глава 1. Обзор литературы
            </HeadingWithGutter>

            <HeadingWithGutter id="toc-s1" level={2}>
              1.1 Генерация с извлечением (RAG)
            </HeadingWithGutter>

            <p className="relative">
              {hasP1Pending ? (
                <span
                  aria-hidden="true"
                  className="absolute top-[var(--space-0-5)] bottom-[var(--space-0-5)] -left-[var(--space-5)] w-[var(--gutter-w)] rounded-pill bg-accent"
                />
              ) : null}
              <span
                contentEditable={!reviewMode}
                suppressContentEditableWarning
                className="outline-none"
              >
                Большие языковые модели{" "}
                {reviewMode ? (
                  <InlineEditSpan
                    edit={c1}
                    fallbackText="хорошо справляются с генерацией текста"
                    active={activeEditId === "c1"}
                    cleanView={cleanView}
                    onSelect={onSelectEdit}
                    onAccept={onAcceptEdit}
                    onReject={onRejectEdit}
                  />
                ) : (
                  "хорошо справляются с генерацией текста"
                )}
                , но склонны к фактическим ошибкам, когда отвечают «по памяти»
              </span>{" "}
              <DocumentCitationBadge
                index={1}
                onClick={() => handleNavigateCitation(1)}
              />
              <span
                contentEditable={!reviewMode}
                suppressContentEditableWarning
                className="outline-none"
              >
                . Подход retrieval-augmented generation дополняет модель поиском
                по внешним источникам: перед ответом система{" "}
                {reviewMode ? (
                  <InlineEditSpan
                    edit={c2}
                    fallbackText="извлекает релевантные фрагменты"
                    active={activeEditId === "c2"}
                    cleanView={cleanView}
                    onSelect={onSelectEdit}
                    onAccept={onAcceptEdit}
                    onReject={onRejectEdit}
                  />
                ) : (
                  "извлекает релевантные фрагменты"
                )}{" "}
                и передаёт их модели вместе с вопросом
              </span>{" "}
              <DocumentCitationBadge
                index={2}
                onClick={() => handleNavigateCitation(2)}
              />
              .
            </p>

            <div
              className={cn(
                "relative",
                !reviewMode && "inline-block max-w-full"
              )}
            >
              <p>
                {passageList === "ul" ? "• " : null}
                {passageList === "ol" ? "1. " : null}
                {passageList === "todo" ? "☐ " : null}
                <span
                  contentEditable={!reviewMode}
                  suppressContentEditableWarning
                  onClick={() => {
                    if (!reviewMode && !inlineMenuOpen) {
                      setInlineMenuOpen(true);
                    }
                  }}
                  onBlur={(event) => {
                    const nextText = event.currentTarget.textContent?.trim();
                    if (nextText && nextText !== passageText) {
                      setPassageText(nextText);
                    }
                  }}
                  className={passageClassName}
                >
                  {passageText}
                </span>
                {Array.from({ length: extraCitationCount }, (_, idx) => (
                  <span key={`extra-cite-${idx}`}>
                    {" "}
                    <DocumentCitationBadge
                      index={idx + 5}
                      onClick={() => handleNavigateCitation(1)}
                    />
                  </span>
                ))}{" "}
                Исследования последних лет показывают, что RAG заметно снижает
                долю выдуманных фактов по сравнению с ответами без поиска{" "}
                <DocumentCitationBadge
                  index={3}
                  onClick={() => handleNavigateCitation(3)}
                />
                .
              </p>

              {showEditingIsland ? (
                <div className="absolute -top-[calc(var(--rail-w)+var(--space-0-5))] left-0 z-20 leading-[var(--leading-normal)] max-md:static max-md:mt-[var(--space-2)] max-md:max-w-full">
                  <EditingIsland
                    ariaLabel="Островок редактирования"
                    className="max-md:w-full max-md:rounded-lg"
                  >
                    <EditingIslandButton
                      icon="quick-actions"
                      active={activePopover === "ai"}
                      aria-label="Быстрые действия ИИ"
                      aria-haspopup="menu"
                      aria-expanded={activePopover === "ai"}
                      onClick={() =>
                        setActivePopover((prev) =>
                          prev === "ai" ? "none" : "ai"
                        )
                      }
                    />
                    <EditingIslandButton
                      icon="comment"
                      active={activePopover === "comment"}
                      aria-label="Комментарий"
                      aria-expanded={activePopover === "comment"}
                      onClick={() =>
                        setActivePopover((prev) =>
                          prev === "comment" ? "none" : "comment"
                        )
                      }
                    />
                    <IslandDivider />
                    <EditingIslandButton
                      icon="plus"
                      active={activePopover === "plus"}
                      aria-label="Вставить блок"
                      aria-haspopup="menu"
                      aria-expanded={activePopover === "plus"}
                      onClick={() =>
                        setActivePopover((prev) =>
                          prev === "plus" ? "none" : "plus"
                        )
                      }
                    />
                    <EditingIslandButton
                      active={activePopover === "style"}
                      aria-label="Стиль текста"
                      aria-haspopup="menu"
                      aria-expanded={activePopover === "style"}
                      onClick={() =>
                        setActivePopover((prev) =>
                          prev === "style" ? "none" : "style"
                        )
                      }
                    >
                      <span
                        aria-hidden="true"
                        className="before:content-['тТ']"
                      />
                      <Icon name="chevron-down" size="xs" aria-hidden />
                    </EditingIslandButton>
                    <IslandDivider />
                    {INLINE_FORMAT_BUTTONS.map((btn) => (
                      <EditingIslandButton
                        key={btn.label}
                        format={btn.format}
                        active={activeFormats.has(btn.format)}
                        aria-label={btn.tip}
                        onClick={() => toggleFormat(btn.format, btn.tip)}
                      >
                        <span aria-hidden="true">{btn.label}</span>
                      </EditingIslandButton>
                    ))}
                    <IslandDivider />
                    <EditingIslandButton
                      active={activePopover === "list"}
                      aria-label="Список"
                      aria-haspopup="menu"
                      aria-expanded={activePopover === "list"}
                      onClick={() =>
                        setActivePopover((prev) =>
                          prev === "list" ? "none" : "list"
                        )
                      }
                    >
                      <Icon name="list" size="lg" aria-hidden />
                      <Icon name="chevron-down" size="xs" aria-hidden />
                    </EditingIslandButton>
                    <IslandDivider />
                    <EditingIslandButton
                      icon="link"
                      active={passageLinked}
                      aria-label="Ссылка"
                      onClick={() => {
                        setPassageLinked((prev) => !prev);
                        showToast(
                          passageLinked ? "Ссылка убрана" : "Ссылка добавлена"
                        );
                      }}
                    />
                    <EditingIslandButton
                      format="cite"
                      aria-label="Ссылка на источник"
                      onClick={() => {
                        setExtraCitationCount((prev) => prev + 1);
                        showToast("Добавлена ссылка на источник папки");
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="before:content-['[1]']"
                      />
                    </EditingIslandButton>
                  </EditingIsland>

                  {activePopover === "ai" ? (
                    <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-21">
                      <MenuSurface
                        aria-label="Быстрые действия ИИ"
                        className="w-[var(--popover-w)]"
                        items={AI_QUICK_ACTIONS.map((action) => ({
                          id: action.id,
                          icon: action.icon,
                          label: action.label,
                          onClick: () => {
                            const prevText = passageText;
                            setActivePopover("none");
                            if (
                              isApiEnabled() &&
                              document.folderId &&
                              isUuid(document.folderId) &&
                              isUuid(document.id)
                            ) {
                              void streamDocumentInlineRemote(
                                document.folderId,
                                document.id,
                                {
                                  instruction: action.label,
                                  document_markdown: document.markdown,
                                  selection: prevText,
                                },
                                (_event, accumulated) => {
                                  if (accumulated.trim()) {
                                    setPassageText(accumulated);
                                  }
                                }
                              )
                                .then((finalText) => {
                                  if (finalText.trim()) {
                                    setPassageText(finalText.trim());
                                  }
                                  showToast(`Применено: ${action.label}`, {
                                    label: "Отменить",
                                    onSelect: () => setPassageText(prevText),
                                  });
                                })
                                .catch(() => {
                                  showToast("Не удалось выполнить ИИ-действие");
                                });
                              return;
                            }
                            setPassageText(action.transform(prevText));
                            showToast(`Применено: ${action.label}`, {
                              label: "Отменить",
                              onSelect: () => setPassageText(prevText),
                            });
                          },
                        }))}
                      />
                    </div>
                  ) : null}

                  {activePopover === "plus" ? (
                    <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-[calc(var(--control-lg)*2+var(--space-2))] z-21">
                      <MenuSurface
                        aria-label="Вставить блок"
                        className="w-[var(--popover-w)]"
                        items={INSERT_BLOCK_OPTIONS.map((opt) => ({
                          id: opt.kind,
                          icon: opt.icon,
                          label: opt.label,
                          meta: opt.meta,
                          onClick: () => handleInsertBlock(opt.kind, opt.label),
                        }))}
                      />
                    </div>
                  ) : null}

                  {activePopover === "style" ? (
                    <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-[calc(var(--control-lg)*3+var(--space-2))] z-21">
                      <MenuSurface
                        aria-label="Стиль текста"
                        className="w-[var(--popover-w)]"
                        items={TEXT_STYLE_OPTIONS.map((opt) => ({
                          id: opt.id,
                          icon: opt.icon,
                          label: opt.label,
                          meta: passageStyle === opt.id ? undefined : opt.meta,
                          active: passageStyle === opt.id,
                          selected: passageStyle === opt.id,
                          onClick: () => {
                            setPassageStyle(opt.id);
                            setActivePopover("none");
                            showToast(`Стиль текста: ${opt.label}`);
                          },
                        }))}
                      />
                    </div>
                  ) : null}

                  {activePopover === "list" ? (
                    <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] right-0 z-21">
                      <MenuSurface
                        aria-label="Список"
                        className="w-[var(--popover-w)]"
                        items={LIST_STYLE_OPTIONS.map((opt) => ({
                          id: opt.id,
                          icon: opt.icon,
                          label: opt.label,
                          meta: passageList === opt.id ? undefined : opt.meta,
                          active: passageList === opt.id,
                          selected: passageList === opt.id,
                          onClick: () => {
                            setPassageList((prev) =>
                              prev === opt.id ? "" : opt.id
                            );
                            setActivePopover("none");
                            showToast(`Применён: ${opt.label}`);
                          },
                        }))}
                      />
                    </div>
                  ) : null}

                  {activePopover === "comment" ? (
                    <div className="ds-pop-in absolute top-[calc(100%-var(--space-1))] left-0 z-21">
                      <Comment
                        mode="compose"
                        ariaLabel="Комментарий к фрагменту"
                        value={composeDraft}
                        onChange={setComposeDraft}
                        placeholder="Комментарий или @агент…"
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setActivePopover("none");
                          }
                          if (event.key === "Enter" && !event.shiftKey) {
                            event.preventDefault();
                            handleCreateComment();
                          }
                        }}
                        onSend={handleCreateComment}
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}

              {userThreads.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setThreadOpen((prev) => !prev)}
                  aria-expanded={threadOpen}
                  aria-label={`Комментарии к фрагменту: ${userThreads.length}`}
                  className="absolute top-0 -right-[calc(var(--space-8)+var(--space-1-5))] inline-flex h-[var(--tile-24)] cursor-pointer items-center gap-[var(--space-0-5)] rounded-sm border-0 bg-note-tint px-[var(--menu-pad)] text-[length:var(--text-xs)] font-semibold text-amber"
                >
                  <Icon name="comment" size="md" aria-hidden />
                  {`${userThreads.length}`}
                </button>
              ) : null}

              {threadOpen && activeThread ? (
                <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-22">
                  <Comment
                    mode="thread"
                    ariaLabel="Комментарии к фрагменту"
                    messages={activeThread.messages.map((msg) => ({
                      avatar: (
                        <Tile size="sm" tone={msg.authorTone}>
                          {msg.authorInitial}
                        </Tile>
                      ),
                      author: msg.author,
                      time: `· ${msg.time}`,
                      mention: msg.mention,
                      text: msg.text,
                    }))}
                    replyValue={replyDrafts[activeThread.id] ?? ""}
                    onReplyChange={(val) => setReplyDraft(activeThread.id, val)}
                    onReplySubmit={() => handleReplySubmit(activeThread)}
                  />
                </div>
              ) : null}
            </div>

            {insertedBlocks.map((block) => {
              if (block.kind === "table") {
                return (
                  <DocumentTable
                    key={block.id}
                    caption="Новая таблица"
                    columns={[{ label: "Параметр" }, { label: "Значение" }]}
                    rows={[{ cells: ["Метрика", "Recall@5"] }]}
                  />
                );
              }
              if (block.kind === "list") {
                return (
                  <ul key={block.id}>
                    <li contentEditable suppressContentEditableWarning>
                      Новый пункт списка
                    </li>
                  </ul>
                );
              }
              if (block.kind === "code") {
                return (
                  <pre
                    key={block.id}
                    contentEditable
                    suppressContentEditableWarning
                    className="rounded-sm bg-fill p-[var(--space-3)] font-mono text-[length:var(--text-sm)] text-ink outline-none"
                  >
                    {"retrieve(query, top_k=5)"}
                  </pre>
                );
              }
              return (
                <blockquote
                  key={block.id}
                  contentEditable
                  suppressContentEditableWarning
                  className="border-l-[length:var(--gutter-w)] border-accent pl-[var(--space-3)] text-muted italic outline-none"
                >
                  Цитата из источника папки
                </blockquote>
              );
            })}

            <HeadingWithGutter id="toc-s2" level={2}>
              1.2 Применение в высшем образовании
            </HeadingWithGutter>

            <p contentEditable={!reviewMode} suppressContentEditableWarning>
              Выделяют три основных сценария использования:
            </p>

            <ul>
              <li className="relative">
                {hasL1Pending ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-[var(--space-0-5)] bottom-[var(--space-0-5)] -left-[var(--space-10)] w-[var(--gutter-w)] rounded-pill bg-accent"
                  />
                ) : null}
                ассистент по учебному курсу,{" "}
                {reviewMode ? (
                  <InlineEditSpan
                    edit={c3}
                    fallbackText="отвечающий по материалам дисциплины"
                    active={activeEditId === "c3"}
                    cleanView={cleanView}
                    onSelect={onSelectEdit}
                    onAccept={onAcceptEdit}
                    onReject={onRejectEdit}
                  />
                ) : (
                  "отвечающий по материалам дисциплины"
                )}
                ;
              </li>
              <li>
                помощь в написании курсовых и выпускных работ{" "}
                <DocumentCitationBadge
                  index={4}
                  onClick={() => handleNavigateCitation(4)}
                />
                ;
              </li>
              <li>проверка оформления по стандартам вуза и ГОСТ.</li>
            </ul>

            <DocumentTable
              className={
                reviewMode
                  ? "flex flex-col [&>p]:mt-0 [&>p]:mb-[var(--space-1)]"
                  : "flex flex-col gap-[var(--space-1-5)]"
              }
              caption="Таблица 1 — Сценарии и требования к источникам"
              columns={[
                { label: "Сценарий" },
                { label: "Источники" },
                { label: "Как проверить" },
              ]}
              rows={[
                {
                  cells: [
                    "Ассистент по курсу",
                    "материалы дисциплины",
                    "цитата из лекции",
                  ],
                },
                {
                  cells: [
                    "Курсовые и ВКР",
                    "обзоры, статьи",
                    {
                      active: Boolean(hasC4Pending && !cleanView),
                      hasHandle: Boolean(hasC4Pending && !cleanView),
                      content: reviewMode ? (
                        <>
                          ссылка{" "}
                          <InlineEditSpan
                            edit={c4}
                            fallbackText="на страницу"
                            active={activeEditId === "c4"}
                            cleanView={cleanView}
                            spaceBetween
                            onSelect={onSelectEdit}
                            onAccept={onAcceptEdit}
                            onReject={onRejectEdit}
                          />
                        </>
                      ) : (
                        "ссылка на страницу"
                      ),
                    },
                  ],
                },
                {
                  cells: [
                    "Проверка оформления",
                    "ГОСТ, методичка",
                    "пункт стандарта",
                  ],
                },
              ]}
            />

            <p>
              При этом остаются открытыми вопросы качества источников и
              академической честности
              {!reviewMode && ghostState === "accepted" ? (
                <span>{`${GHOST_COMPLETION}.`}</span>
              ) : !reviewMode &&
                autocompleteEnabled &&
                ghostState === "idle" ? (
                <>
                  <span
                    aria-hidden="true"
                    className="ml-[var(--space-0-5)] inline-block h-[1em] w-[var(--space-1-5)] bg-ink align-[calc(var(--space-0-5)*-1)]"
                  />
                  <span
                    onClick={acceptGhostCompletion}
                    className="inline-flex cursor-pointer items-center gap-[var(--space-1-5)] text-faint transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:text-subtle"
                  >
                    {GHOST_COMPLETION}
                    <Kbd>Tab</Kbd>
                  </span>
                </>
              ) : (
                "."
              )}
            </p>
          </>
        ) : (
          <>
            <HeadingWithGutter id="toc-h1" level={1}>
              {document.title}
            </HeadingWithGutter>
            {!reviewMode &&
            isApiEnabled() &&
            document.folderId &&
            isUuid(document.folderId) &&
            isUuid(document.id) ? (
              <div className="relative mb-[var(--space-3)] inline-block">
                <EditingIsland>
                  <EditingIslandButton
                    icon="quick-actions"
                    active={activePopover === "ai"}
                    aria-label="Быстрые действия ИИ"
                    aria-haspopup="menu"
                    aria-expanded={activePopover === "ai"}
                    onClick={() =>
                      setActivePopover((prev) =>
                        prev === "ai" ? "none" : "ai"
                      )
                    }
                  />
                </EditingIsland>
                {activePopover === "ai" ? (
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-21">
                    <MenuSurface
                      aria-label="Быстрые действия ИИ"
                      className="w-[var(--popover-w)]"
                      items={AI_QUICK_ACTIONS.map((action) => ({
                        id: action.id,
                        icon: action.icon,
                        label: action.label,
                        onClick: () => {
                          const prevMd = document.markdown;
                          const targetFolderId = document.folderId;
                          const targetDocId = document.id;
                          setActivePopover("none");
                          void streamDocumentInlineRemote(
                            targetFolderId,
                            targetDocId,
                            {
                              instruction: action.label,
                              document_markdown: prevMd,
                            },
                            (_event, accumulated) => {
                              if (!accumulated.trim()) return;
                              setFreeDraft(accumulated);
                              updateDocumentCache((prev) => ({
                                ...prev,
                                markdown: accumulated,
                                updatedAt: getNow(),
                              }));
                            }
                          )
                            .then((finalText) => {
                              const nextMd = finalText.trim();
                              if (!nextMd) return;
                              setFreeDraft(nextMd);
                              updateDocumentCache((prev) => ({
                                ...prev,
                                markdown: nextMd,
                                updatedAt: getNow(),
                              }));
                              void updateDocumentRemote(
                                targetFolderId,
                                targetDocId,
                                { markdown: nextMd }
                              ).catch(() => undefined);
                              showToast(`Применено: ${action.label}`, {
                                label: "Отменить",
                                onSelect: () => {
                                  setFreeDraft(prevMd);
                                  updateDocumentCache((prev) => ({
                                    ...prev,
                                    markdown: prevMd,
                                    updatedAt: getNow(),
                                  }));
                                  void updateDocumentRemote(
                                    targetFolderId,
                                    targetDocId,
                                    { markdown: prevMd }
                                  ).catch(() => undefined);
                                },
                              });
                            })
                            .catch(() => {
                              showToast("Не удалось выполнить ИИ-действие");
                            });
                        },
                      }))}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}
            {document.markdown
              .split(/\n{2,}/)
              .filter((block) => block.trim() && !block.startsWith("# "))
              .map((block, index) => {
                if (block.startsWith("## ")) {
                  return (
                    <HeadingWithGutter key={`h-${index}`} level={2}>
                      {block.replace(/^##\s+/, "")}
                    </HeadingWithGutter>
                  );
                }
                const matchingEdit = reviewMode ? edits[index] : undefined;
                return (
                  <p
                    key={`p-${index}`}
                    contentEditable={!reviewMode}
                    suppressContentEditableWarning
                    onBlur={(event) => {
                      if (
                        reviewMode ||
                        !isApiEnabled() ||
                        !document.folderId ||
                        !isUuid(document.folderId) ||
                        !isUuid(document.id)
                      ) {
                        return;
                      }
                      const nextParagraph =
                        event.currentTarget.textContent?.trim() ?? "";
                      if (!nextParagraph || nextParagraph === block) return;
                      const nextMd = document.markdown.replace(
                        block,
                        nextParagraph
                      );
                      setFreeDraft(nextMd);
                      updateDocumentCache((prev) => ({
                        ...prev,
                        markdown: nextMd,
                        updatedAt: getNow(),
                      }));
                      void updateDocumentRemote(
                        document.folderId,
                        document.id,
                        { markdown: nextMd }
                      ).catch(() => {
                        showToast("Не удалось сохранить документ на сервере");
                      });
                    }}
                    className="relative outline-none"
                  >
                    {matchingEdit ? (
                      <InlineEditSpan
                        edit={matchingEdit}
                        fallbackText={block}
                        active={activeEditId === matchingEdit.id}
                        cleanView={cleanView}
                        onSelect={onSelectEdit}
                        onAccept={onAcceptEdit}
                        onReject={onRejectEdit}
                      />
                    ) : (
                      block
                    )}
                  </p>
                );
              })}
            {!reviewMode ? (
              <p
                contentEditable
                suppressContentEditableWarning
                data-placeholder="Начните писать текст документа…"
                onBlur={(event) => {
                  const added = event.currentTarget.textContent?.trim() ?? "";
                  if (!added) return;
                  const nextMd = `${document.markdown.trimEnd()}\n\n${added}`;
                  event.currentTarget.textContent = "";
                  setFreeDraft(nextMd);
                  updateDocumentCache((prev) => ({
                    ...prev,
                    markdown: nextMd,
                    updatedAt: getNow(),
                  }));
                  if (
                    isApiEnabled() &&
                    document.folderId &&
                    isUuid(document.folderId) &&
                    isUuid(document.id)
                  ) {
                    void updateDocumentRemote(document.folderId, document.id, {
                      markdown: nextMd,
                    }).catch(() => {
                      showToast("Не удалось сохранить документ на сервере");
                    });
                  }
                }}
                className="min-h-[var(--space-10)] outline-none empty:before:text-faint empty:before:content-[attr(data-placeholder)]"
              />
            ) : null}
          </>
        )}
      </Document>
    </div>
  );
}
