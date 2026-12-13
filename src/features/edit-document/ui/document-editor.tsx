"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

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
  toDocumentSummary,
} from "@/entities/document";
import {
  type AvailableCommentAgent,
  buildMockAgentCommentReply,
  createUserCommentThread,
  extractAgentMention,
} from "@/features/edit-document/model/comments";
import { useEditDocumentStore } from "@/features/edit-document/model/store";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { IslandDivider } from "@/shared/ui/island";
import { Kbd } from "@/shared/ui/kbd";
import { Tile } from "@/shared/ui/tile";

export interface DocumentEditorProps {
  document: DocumentRecord;
  /** Режим отображения документа: визуальный или исходный Markdown. */
  viewMode?: "visual" | "source";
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

const SELECTED_PASSAGE =
  "В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст.";

const INLINE_FORMAT_BUTTONS = [
  { label: "B", tip: "Жирный · Ctrl+B", format: "bold" as const },
  { label: "I", tip: "Курсив · Ctrl+I", format: "italic" as const },
  { label: "U", tip: "Подчёркнутый · Ctrl+U", format: "underline" as const },
  { label: "S", tip: "Зачёркнутый", format: "strike" as const },
  { label: "{}", tip: "Код", format: "code" as const },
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
          "absolute right-full mr-[var(--space-2)] h-[var(--status)] px-[var(--space-1)] font-sans text-[length:var(--text-xs)] leading-[var(--status)] font-semibold text-subtle",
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
 * Поверхность редактора документа (`ChatPanel.dc.html` и `Edits.dc.html`).
 * В визуальном режиме показывает чистую вёрстку `Luminescence.Document`,
 * плавающий `EditingIsland` над выделенным фрагментом и инлайн-правки агента
 * прямо в абзацах, списке и ячейке таблицы без вынесения карточек над текстом.
 */
export function DocumentEditor({
  document,
  viewMode = "visual",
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

  // В артборде ChatPanel выделение и EditingIsland открыты на втором абзаце;
  // в Edits они скрыты, чтобы фокус оставался на инлайн-правках агента.
  const [inlineMenuOpen, setInlineMenuOpen] = useState(!reviewMode);
  const [commentComposeOpen, setCommentComposeOpen] = useState(false);
  const [threadOpen, setThreadOpen] = useState(false);
  const [userThreads, setUserThreads] = useState<DocumentCommentThread[]>([]);

  const updateDocumentCache = (
    updater: (prev: DocumentRecord) => DocumentRecord
  ) => {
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
  };

  const handleCreateComment = () => {
    if (!composeDraft.trim()) return;
    const timestamp = getNow();
    const threadId = `comment-${document.id}-${userThreads.length + 1}`;
    const thread = createUserCommentThread({
      id: threadId,
      messageId: `${threadId}-m1`,
      quote: SELECTED_PASSAGE,
      anchorFrom: 0,
      anchorTo: SELECTED_PASSAGE.length,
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
    setCommentComposeOpen(false);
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
        <Document mode="markdown" page source={document.markdown} />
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

  return (
    <div className={cn("min-h-0 flex-1 overflow-y-auto", className)}>
      <Document
        className={cn(
          "doc-page mx-auto pt-[var(--space-10)]",
          reviewMode
            ? "box-content w-auto max-w-[var(--column-w)] px-[var(--space-10)] pb-[calc(var(--space-12)*3+var(--space-4))] [&_p]:my-[var(--space-4)] [&_ul]:my-[var(--space-4)]"
            : "w-[min(100%,var(--doc-w))] px-[var(--space-6)] pb-[var(--space-12)]"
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
              , но склонны к фактическим ошибкам, когда отвечают «по памяти»{" "}
              <DocumentCitationBadge index={1} />. Подход retrieval-augmented
              generation дополняет модель поиском по внешним источникам: перед
              ответом система{" "}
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
              и передаёт их модели вместе с вопросом{" "}
              <DocumentCitationBadge index={2} />.
            </p>

            <div className={cn("relative", !reviewMode && "inline-block")}>
              <p>
                <span
                  onClick={() => {
                    if (!reviewMode) {
                      setInlineMenuOpen((prev) => !prev);
                    }
                  }}
                  className={cn(
                    !reviewMode && "cursor-text",
                    showEditingIsland &&
                      "rounded-xs bg-selection outline outline-selection"
                  )}
                >
                  {SELECTED_PASSAGE}
                </span>{" "}
                Исследования последних лет показывают, что RAG заметно снижает
                долю выдуманных фактов по сравнению с ответами без поиска{" "}
                <DocumentCitationBadge index={3} />.
              </p>

              {showEditingIsland ? (
                <div className="absolute -top-[calc(var(--rail-w)+var(--space-0-5))] left-0 z-20 leading-[var(--leading-normal)]">
                  <EditingIsland ariaLabel="Островок редактирования">
                    <EditingIslandButton
                      icon="quick-actions"
                      aria-label="Быстрые действия ИИ"
                      onClick={() =>
                        showToast("Быстрые действия ИИ доступны по выделению")
                      }
                    />
                    <EditingIslandButton
                      icon="comment"
                      active={commentComposeOpen}
                      aria-label="Комментарий"
                      onClick={() => setCommentComposeOpen((prev) => !prev)}
                    />
                    <IslandDivider />
                    <EditingIslandButton
                      icon="plus"
                      aria-label="Вставить блок"
                      onClick={() => showToast("Вставка блока")}
                    />
                    <EditingIslandButton aria-label="Стиль текста">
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
                        aria-label={btn.tip}
                      >
                        <span aria-hidden="true">{btn.label}</span>
                      </EditingIslandButton>
                    ))}
                    <IslandDivider />
                    <EditingIslandButton aria-label="Список">
                      <Icon name="list" size="lg" aria-hidden />
                      <Icon name="chevron-down" size="xs" aria-hidden />
                    </EditingIslandButton>
                    <IslandDivider />
                    <EditingIslandButton icon="link" aria-label="Ссылка" />
                    <EditingIslandButton
                      format="cite"
                      aria-label="Ссылка на источник"
                    >
                      <span
                        aria-hidden="true"
                        className="before:content-['[1]']"
                      />
                    </EditingIslandButton>
                  </EditingIsland>

                  {commentComposeOpen ? (
                    <div className="absolute top-[calc(100%-var(--space-1))] left-0 z-21">
                      <Comment
                        mode="compose"
                        ariaLabel="Комментарий к фрагменту"
                        value={composeDraft}
                        onChange={setComposeDraft}
                        placeholder="Комментарий или @агент…"
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setCommentComposeOpen(false);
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
                <div className="absolute top-[calc(100%+var(--space-1))] left-0 z-22">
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

            <HeadingWithGutter id="toc-s2" level={2}>
              1.2 Применение в высшем образовании
            </HeadingWithGutter>

            <p>Выделяют три основных сценария использования:</p>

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
                <DocumentCitationBadge index={4} />;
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
              {!reviewMode ? (
                <>
                  <span
                    aria-hidden="true"
                    className="ml-[var(--space-0-5)] inline-block h-[1em] w-[var(--space-1-5)] bg-ink align-[calc(var(--space-0-5)*-1)]"
                  />
                  <span className="inline-flex items-center gap-[var(--space-1-5)] text-faint">
                    : как отличить собственный вклад студента от текста,
                    предложенного моделью, и как ссылаться на ответы агента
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
                  <p key={`p-${index}`} className="relative">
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
          </>
        )}
      </Document>
    </div>
  );
}
