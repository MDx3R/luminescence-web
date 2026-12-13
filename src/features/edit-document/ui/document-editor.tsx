"use client";

import { useQueryClient } from "@tanstack/react-query";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { type ReactNode, useEffect, useState } from "react";

import {
  addCommentThread,
  Comment,
  CommentPin,
  type DocumentCommentThread,
  documentKeys,
  type DocumentRecord,
  type DocumentSummary,
  EditingIsland,
  EditingIslandButton,
  replyToCommentThread,
  resolveCommentThread,
  setCommentThreadStatus,
  toDocumentSummary,
} from "@/entities/document";
import {
  type AvailableCommentAgent,
  buildMockAgentCommentReply,
  createUserCommentThread,
  extractAgentMention,
  reopenCommentThread,
} from "@/features/edit-document/model/comments";
import { useEditDocumentStore } from "@/features/edit-document/model/store";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IslandDivider } from "@/shared/ui/island";
import { Tile } from "@/shared/ui/tile";

export interface DocumentEditorProps {
  document: DocumentRecord;
  /** Список доступных агентов папки для автоопределения `@упоминаний` в комментариях. */
  availableAgents?: readonly AvailableCommentAgent[];
  /** Слот для инлайн-блока правок агента (инверсия зависимостей без кросс-импорта фич). */
  editsSlot?: ReactNode;
  className?: string;
}

interface SelectionToolbarState {
  text: string;
  from: number;
  to: number;
}

function pinStatusForThread(
  thread: DocumentCommentThread
): "idle" | "working" | "unread" {
  if (thread.status === "working") return "working";
  if (thread.status === "unread") return "unread";
  return "idle";
}

/**
 * Интерактивный TipTap-редактор документа с плавающим островком форматирования
 * (`EditingIsland`), монохромными пинами комментариев и `@агент`-упоминаниями.
 */
export function DocumentEditor({
  document,
  availableAgents = [],
  editsSlot,
  className,
}: DocumentEditorProps) {
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const activeCommentId = useEditDocumentStore(
    (state) => state.activeCommentId
  );
  const openComment = useEditDocumentStore((state) => state.openComment);
  const closeComment = useEditDocumentStore((state) => state.closeComment);
  const composeSelection = useEditDocumentStore(
    (state) => state.composeSelection
  );
  const startCompose = useEditDocumentStore((state) => state.startCompose);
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
  const showResolvedComments = useEditDocumentStore(
    (state) => state.showResolvedComments
  );
  const toggleShowResolved = useEditDocumentStore(
    (state) => state.toggleShowResolved
  );

  const [selection, setSelection] = useState<SelectionToolbarState | null>(
    null
  );

  // Стабильный набор расширений TipTap на всё время жизни редактора.
  const [extensions] = useState(() => [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: { openOnClick: false },
    }),
    TaskList,
    TaskItem.configure({ nested: true }),
    TableKit.configure({ table: { resizable: false, cellMinWidth: 60 } }),
    Markdown,
  ]);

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
        queryClient.setQueryData<DocumentSummary[]>(
          documentKeys.byFolder(next.folderId),
          (list) =>
            list
              ? list.map((item) => (item.id === summary.id ? summary : item))
              : list
        );
        return next;
      }
    );
  };

  const editor = useEditor({
    extensions,
    content: document.markdown,
    contentType: "markdown",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "document-prose outline-none",
        "aria-label": `Редактор документа «${document.title}»`,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const nextMarkdown = currentEditor.getMarkdown();
      updateDocumentCache((prev) => ({
        ...prev,
        markdown: nextMarkdown,
        updatedAt: getNow(),
      }));
    },
    onSelectionUpdate: ({ editor: currentEditor }) => {
      const { from, to, empty } = currentEditor.state.selection;
      if (empty) {
        setSelection(null);
        return;
      }
      const text = currentEditor.state.doc.textBetween(from, to, " ").trim();
      if (!text) {
        setSelection(null);
        return;
      }
      setSelection({ text, from, to });
    },
  });

  // Синхронизируем содержимое TipTap при переключении на другой документ.
  useEffect(() => {
    if (!editor) return;
    if (editor.getMarkdown() !== document.markdown) {
      editor.commands.setContent(document.markdown, {
        contentType: "markdown",
      });
    }
  }, [document.id, document.markdown, editor]);

  const handleCreateComment = () => {
    if (!composeSelection || !composeDraft.trim()) return;
    const timestamp = getNow();
    const threadId = `comment-${document.id}-${document.comments.length + 1}`;
    const thread = createUserCommentThread({
      id: threadId,
      messageId: `${threadId}-m1`,
      quote: composeSelection.quote,
      anchorFrom: composeSelection.from,
      anchorTo: composeSelection.to,
      rawText: composeDraft,
      agents: availableAgents,
    });

    updateDocumentCache((prev) => ({
      ...addCommentThread(prev, thread),
      updatedAt: timestamp,
    }));

    cancelCompose();
    openComment(threadId);

    if (thread.agent) {
      const reply = buildMockAgentCommentReply({
        id: `${threadId}-agent-reply`,
        agentName: thread.agent.name,
        agentInitial: thread.agent.initial,
        agentTone: thread.agent.tone,
        quote: thread.quote,
        prompt: thread.messages[0]?.text ?? "",
      });
      updateDocumentCache((prev) =>
        replyToCommentThread(prev, threadId, reply, "unread")
      );
      showToast(`${thread.agent.name} ответил в комментарии`);
    } else {
      showToast("Комментарий добавлен");
    }
  };

  const handleReplySubmit = (thread: DocumentCommentThread) => {
    const draft = (replyDrafts[thread.id] ?? "").trim();
    if (!draft) return;

    const parsed = extractAgentMention(draft, availableAgents);
    const matchedAgent = parsed.agentName
      ? availableAgents.find(
          (item) => item.name.toLowerCase() === parsed.agentName?.toLowerCase()
        )
      : undefined;

    const userMsg = {
      id: `${thread.id}-m-${thread.messages.length + 1}`,
      author: "Вы",
      authorInitial: "Д",
      authorTone: "folder" as const,
      time: "сейчас",
      mention: parsed.mention,
      text: parsed.body || draft,
    };

    updateDocumentCache((prev) =>
      replyToCommentThread(prev, thread.id, userMsg, "default")
    );
    clearReplyDraft(thread.id);

    const targetAgentName = parsed.agentName ?? thread.agent?.name;
    if (targetAgentName && (parsed.mention || thread.agent)) {
      const reply = buildMockAgentCommentReply({
        id: `${thread.id}-m-${thread.messages.length + 2}`,
        agentName: matchedAgent?.name ?? targetAgentName,
        agentInitial: matchedAgent?.initial ?? thread.agent?.initial,
        agentTone: matchedAgent?.tone ?? thread.agent?.tone,
        quote: thread.quote,
        prompt: parsed.body || draft,
      });
      updateDocumentCache((prev) =>
        replyToCommentThread(prev, thread.id, reply, "unread")
      );
    }
  };

  const handleToggleResolve = (thread: DocumentCommentThread) => {
    if (thread.resolved) {
      updateDocumentCache((prev) => reopenCommentThread(prev, thread.id));
      showToast("Комментарий открыт повторно");
    } else {
      updateDocumentCache((prev) => resolveCommentThread(prev, thread.id));
      closeComment();
      showToast("Комментарий отмечен решённым");
    }
  };

  const handleOpenThread = (thread: DocumentCommentThread) => {
    if (activeCommentId === thread.id) {
      closeComment();
      return;
    }
    if (thread.status === "unread") {
      updateDocumentCache((prev) =>
        setCommentThreadStatus(prev, thread.id, "default")
      );
    }
    openComment(thread.id);
  };

  const openThreads = document.comments.filter((thread) => !thread.resolved);
  const resolvedThreads = document.comments.filter((thread) => thread.resolved);
  const visibleThreads = showResolvedComments ? document.comments : openThreads;

  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-1 overflow-y-auto px-[var(--space-8)] pt-[var(--space-6)] pb-[calc(var(--space-14)+var(--space-6))]",
        className
      )}
    >
      <div className="mx-auto flex w-full max-w-[var(--doc-w)] items-start gap-[var(--space-6)]">
        <div className="relative min-w-0 flex-1">
          {editor && selection ? (
            <div className="sticky top-[var(--space-2)] z-20 mb-[var(--space-3)] flex justify-start">
              <EditingIsland>
                <EditingIslandButton
                  format="bold"
                  active={editor.isActive("bold")}
                  aria-label="Жирный"
                  onClick={() => editor.chain().focus().toggleBold().run()}
                >
                  Ж
                </EditingIslandButton>
                <EditingIslandButton
                  format="italic"
                  active={editor.isActive("italic")}
                  aria-label="Курсив"
                  onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                  К
                </EditingIslandButton>
                <EditingIslandButton
                  format="strike"
                  active={editor.isActive("strike")}
                  aria-label="Зачёркнутый"
                  onClick={() => editor.chain().focus().toggleStrike().run()}
                >
                  S
                </EditingIslandButton>
                <EditingIslandButton
                  format="code"
                  active={editor.isActive("code")}
                  aria-label="Код"
                  onClick={() => editor.chain().focus().toggleCode().run()}
                >
                  {"</>"}
                </EditingIslandButton>
                <IslandDivider />
                <EditingIslandButton
                  active={editor.isActive("heading", { level: 1 })}
                  aria-label="Заголовок 1"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 1 }).run()
                  }
                >
                  H1
                </EditingIslandButton>
                <EditingIslandButton
                  active={editor.isActive("heading", { level: 2 })}
                  aria-label="Заголовок 2"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 2 }).run()
                  }
                >
                  H2
                </EditingIslandButton>
                <EditingIslandButton
                  active={editor.isActive("heading", { level: 3 })}
                  aria-label="Заголовок 3"
                  onClick={() =>
                    editor.chain().focus().toggleHeading({ level: 3 }).run()
                  }
                >
                  H3
                </EditingIslandButton>
                <IslandDivider />
                <EditingIslandButton
                  icon="list"
                  active={editor.isActive("bulletList")}
                  aria-label="Маркированный список"
                  onClick={() =>
                    editor.chain().focus().toggleBulletList().run()
                  }
                />
                <EditingIslandButton
                  icon="arrow-down-1-0"
                  active={editor.isActive("orderedList")}
                  aria-label="Нумерованный список"
                  onClick={() =>
                    editor.chain().focus().toggleOrderedList().run()
                  }
                />
                <EditingIslandButton
                  icon="quote"
                  active={editor.isActive("blockquote")}
                  aria-label="Цитата"
                  onClick={() =>
                    editor.chain().focus().toggleBlockquote().run()
                  }
                />
                <IslandDivider />
                <EditingIslandButton
                  icon="comment"
                  aria-label="Добавить комментарий"
                  onClick={() =>
                    startCompose({
                      quote: selection.text,
                      from: selection.from,
                      to: selection.to,
                    })
                  }
                />
              </EditingIsland>
            </div>
          ) : null}

          {editsSlot ? (
            <div className="mb-[var(--space-5)]">{editsSlot}</div>
          ) : null}

          <EditorContent editor={editor} />
        </div>

        {/* Поле комментариев справа от текста документа */}
        <aside
          aria-label="Комментарии к документу"
          className="flex w-[var(--space-14)] shrink-0 flex-col items-end gap-[var(--space-2)] pt-[var(--space-2)]"
        >
          {composeSelection ? (
            <div className="relative">
              <div className="absolute top-0 right-0 z-30 w-[var(--comment-w)]">
                <Comment
                  mode="compose"
                  quote={composeSelection.quote}
                  value={composeDraft}
                  onChange={setComposeDraft}
                  placeholder="Комментарий или @агент…"
                  multiline
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      cancelCompose();
                    }
                    if (
                      event.key === "Enter" &&
                      (event.ctrlKey || event.metaKey)
                    ) {
                      event.preventDefault();
                      handleCreateComment();
                    }
                  }}
                  onSend={handleCreateComment}
                />
              </div>
            </div>
          ) : null}

          {visibleThreads.map((thread) => {
            const isOpen = activeCommentId === thread.id;
            const replyValue = replyDrafts[thread.id] ?? "";
            return (
              <div key={thread.id} className="relative">
                <CommentPin
                  count={thread.messages.length}
                  status={pinStatusForThread(thread)}
                  active={isOpen}
                  ariaLabel={
                    thread.agent
                      ? `${thread.agent.initial}${thread.messages.length} · Комментарий: ${thread.quote}`
                      : `${thread.messages.length} · Комментарий: ${thread.quote}`
                  }
                  tile={
                    thread.agent ? (
                      <Tile size="xs" tone={thread.agent.tone}>
                        {thread.agent.initial}
                      </Tile>
                    ) : undefined
                  }
                  onClick={() => handleOpenThread(thread)}
                />
                {isOpen ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] right-0 z-30 w-[var(--comment-w)]">
                    <Comment
                      mode="thread"
                      quote={thread.quote}
                      status={thread.status === "working" ? "working" : "idle"}
                      agent={
                        thread.agent
                          ? {
                              name: thread.agent.name,
                              task: thread.agent.task,
                              tile: (
                                <Tile size="sm" tone={thread.agent.tone}>
                                  {thread.agent.initial}
                                </Tile>
                              ),
                            }
                          : undefined
                      }
                      messages={thread.messages.map((msg) => ({
                        author: msg.author,
                        time: msg.time,
                        mention: msg.mention,
                        text: msg.text,
                        working: msg.working,
                        avatar: (
                          <Tile size="sm" tone={msg.authorTone}>
                            {msg.authorInitial}
                          </Tile>
                        ),
                      }))}
                      onResolve={() => handleToggleResolve(thread)}
                      replyValue={replyValue}
                      onReplyChange={(val) => setReplyDraft(thread.id, val)}
                      onReplySubmit={() => handleReplySubmit(thread)}
                    />
                    {thread.resolved ? (
                      <div className="mt-[var(--space-1)] flex justify-end">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleResolve(thread)}
                        >
                          <Icon name="rotate-cw" size="sm" />
                          Открыть снова
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}

          {resolvedThreads.length > 0 ? (
            <button
              type="button"
              onClick={toggleShowResolved}
              className="mt-[var(--space-1)] cursor-pointer border-0 bg-transparent p-0 font-sans text-[length:var(--text-xs)] text-subtle hover:text-ink"
            >
              {showResolvedComments
                ? "Скрыть решённые"
                : `Решённые (${resolvedThreads.length})`}
            </button>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
