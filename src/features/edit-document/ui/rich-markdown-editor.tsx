"use client";

import { TaskItem, TaskList } from "@tiptap/extension-list";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import { Markdown } from "@tiptap/markdown";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";

import {
  Comment,
  type DocumentCommentThread,
  type DocumentRecord,
  EditingIsland,
  EditingIslandButton,
  streamDocumentAutocompleteRemote,
  streamDocumentInlineRemote,
} from "@/entities/document";
import {
  type AvailableCommentAgent,
  buildMockAgentCommentReply,
  createUserCommentThread,
} from "@/features/edit-document/model/comments";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IslandDivider } from "@/shared/ui/island";
import { Kbd } from "@/shared/ui/kbd";
import { MenuSurface } from "@/shared/ui/menu";

type IslandPopoverKind =
  "none" | "ai" | "comment" | "plus" | "style" | "list" | "link";

type TextStyleId = "p" | "h1" | "h2" | "h3" | "quote" | "code";
type ListStyleId = "ul" | "ol" | "todo";
type InlineFormatId = "bold" | "italic" | "underline" | "strike" | "code";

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
}[] = [
  {
    id: "polish",
    icon: "sparkles",
    label: "Улучшить академический стиль",
  },
  {
    id: "shorten",
    icon: "align-left",
    label: "Сократить фрагмент",
  },
  {
    id: "expand",
    icon: "book",
    label: "Развернуть и дополнить мысль",
  },
];

const TEXT_STYLE_OPTIONS: readonly {
  id: TextStyleId;
  icon: IconName;
  label: string;
  meta: string;
}[] = [
  { id: "p", icon: "align-left", label: "Обычный текст", meta: "Текст" },
  { id: "h1", icon: "type", label: "Заголовок 1", meta: "#" },
  { id: "h2", icon: "type", label: "Заголовок 2", meta: "##" },
  { id: "h3", icon: "type", label: "Заголовок 3", meta: "###" },
  { id: "quote", icon: "quote", label: "Цитата", meta: ">" },
  { id: "code", icon: "code", label: "Блок кода", meta: "```" },
];

const LIST_STYLE_OPTIONS: readonly {
  id: ListStyleId;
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
  kind: "table" | "list" | "todo" | "code" | "quote" | "hr";
  icon: IconName;
  label: string;
  meta: string;
}[] = [
  { kind: "table", icon: "layout-grid", label: "Таблица", meta: "| |" },
  { kind: "list", icon: "list", label: "Список", meta: "-" },
  { kind: "todo", icon: "check", label: "Чек-лист", meta: "- [ ]" },
  { kind: "code", icon: "code", label: "Блок кода", meta: "```" },
  { kind: "quote", icon: "quote", label: "Цитата", meta: ">" },
];

function ensureInitialMarkdown(doc: DocumentRecord): string {
  const trimmed = doc.markdown.trim();
  if (trimmed.length > 0) return doc.markdown;
  return `# ${doc.title}\n\n`;
}

export interface RichMarkdownEditorProps {
  document: DocumentRecord;
  autocompleteEnabled?: boolean;
  readOnly?: boolean;
  availableAgents?: readonly AvailableCommentAgent[];
  onSaveMarkdown: (nextMarkdown: string) => void;
  onAddCommentThread?: (thread: DocumentCommentThread) => void;
}

/**
 * Полнофункциональный Markdown-редактор на базе TipTap v3 + `@tiptap/markdown`:
 * живые Markdown-шорткаты (`# `, `## `, `- `, `1. `, `- [ ] `, `> `, ```` ``` ````),
 * таблицы, полный `EditingIsland` над выделением и над документом,
 * инлайн-ИИ и автодополнение (`Ctrl+Space` / `Tab`).
 */
export function RichMarkdownEditor({
  document,
  autocompleteEnabled = true,
  readOnly = false,
  availableAgents = [],
  onSaveMarkdown,
  onAddCommentThread,
}: RichMarkdownEditorProps) {
  const showToast = useToastStore((state) => state.showToast);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedMarkdownRef = useRef<string>(
    ensureInitialMarkdown(document)
  );
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  const [activePopover, setActivePopover] = useState<IslandPopoverKind>("none");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [linkDraft, setLinkDraft] = useState("");
  const [composeDraft, setComposeDraft] = useState("");
  const [ghostSuggestion, setGhostSuggestion] = useState<string | null>(null);
  const [citationSeq, setCitationSeq] = useState(1);
  const [selectionCoords, setSelectionCoords] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const flushSave = useCallback(
    (markdown: string) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (markdown === lastEmittedMarkdownRef.current) return;
      lastEmittedMarkdownRef.current = markdown;
      onSaveMarkdown(markdown);
    },
    [onSaveMarkdown]
  );

  const scheduleSave = useCallback(
    (markdown: string) => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        saveTimerRef.current = null;
        if (markdown === lastEmittedMarkdownRef.current) return;
        lastEmittedMarkdownRef.current = markdown;
        onSaveMarkdown(markdown);
      }, 500);
    },
    [onSaveMarkdown]
  );

  const editor = useEditor({
    immediatelyRender: false,
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Markdown,
    ],
    content: ensureInitialMarkdown(document),
    contentType: "markdown",
    editorProps: {
      attributes: {
        class: cn(
          "document-prose min-h-[280px] outline-none",
          "[&_::selection]:bg-selection",
          "[&_h1]:before:pointer-events-none [&_h1]:before:absolute [&_h1]:before:top-[var(--space-1-5)] [&_h1]:before:right-full [&_h1]:before:mr-[var(--space-2)] [&_h1]:before:font-sans [&_h1]:before:text-[length:var(--text-xs)] [&_h1]:before:font-semibold [&_h1]:before:text-subtle [&_h1]:before:content-['H1'] max-md:[&_h1]:before:hidden",
          "[&_h2]:before:pointer-events-none [&_h2]:before:absolute [&_h2]:before:top-[var(--space-0-5)] [&_h2]:before:right-full [&_h2]:before:mr-[var(--space-2)] [&_h2]:before:font-sans [&_h2]:before:text-[length:var(--text-xs)] [&_h2]:before:font-semibold [&_h2]:before:text-subtle [&_h2]:before:content-['H2'] max-md:[&_h2]:before:hidden",
          "[&_h3]:before:pointer-events-none [&_h3]:before:absolute [&_h3]:before:top-[var(--space-0-5)] [&_h3]:before:right-full [&_h3]:before:mr-[var(--space-2)] [&_h3]:before:font-sans [&_h3]:before:text-[length:var(--text-xs)] [&_h3]:before:font-semibold [&_h3]:before:text-subtle [&_h3]:before:content-['H3'] max-md:[&_h3]:before:hidden",
          "[&_pre]:my-[var(--space-3)] [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:border [&_pre]:border-line [&_pre]:bg-bg [&_pre]:p-[var(--space-3)] [&_pre]:font-mono [&_pre]:text-[length:var(--text-xs)] [&_pre_code]:bg-transparent [&_pre_code]:p-0",
          "[&_hr]:my-[var(--space-5)] [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-line",
          "[&_table]:my-[var(--space-4)] [&_table]:w-full [&_table]:border-collapse [&_table]:text-[length:var(--text-sm)]",
          "[&_th]:border [&_th]:border-line-strong [&_th]:bg-table-head [&_th]:px-[var(--space-2-5)] [&_th]:py-[var(--space-1-5)] [&_th]:text-left [&_th]:font-semibold",
          "[&_td]:border [&_td]:border-line-strong [&_td]:px-[var(--space-2-5)] [&_td]:py-[var(--space-1-5)] [&_td]:align-top",
          "[&_td_p]:m-0 [&_th_p]:m-0"
        ),
        "aria-label": `Текст документа ${document.title}`,
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      setGhostSuggestion(null);
      const nextMd = activeEditor.getMarkdown();
      scheduleSave(nextMd);
    },
    onBlur: ({ editor: activeEditor }) => {
      flushSave(activeEditor.getMarkdown());
    },
  });

  // Синхронизируем внешние изменения (например, переключение из «Исходный Markdown» обратно в визуальный).
  useEffect(() => {
    if (!editor) return;
    const incoming = ensureInitialMarkdown(document);
    if (incoming === lastEmittedMarkdownRef.current) return;
    lastEmittedMarkdownRef.current = incoming;
    editor.commands.setContent(incoming, {
      contentType: "markdown",
      emitUpdate: false,
    });
  }, [document, editor]);

  // Сбрасываем таймер при размонтировании, не теряя несохранённый текст.
  useEffect(() => {
    return () => {
      aiAbortRef.current?.abort();
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, []);

  // Позиционируем плавающий EditingIsland прямо над выделенным текстом.
  useEffect(() => {
    if (!editor || readOnly) return;

    const updateSelectionPosition = () => {
      const { from, to, empty } = editor.state.selection;
      if (empty || from === to) {
        setSelectionCoords(null);
        return;
      }
      const container = containerRef.current;
      if (!container) return;
      try {
        const start = editor.view.coordsAtPos(from);
        const end = editor.view.coordsAtPos(to);
        const rect = container.getBoundingClientRect();
        const midX = (start.left + end.right) / 2 - rect.left;
        const clampedLeft = Math.max(0, Math.min(midX - 220, rect.width - 440));
        const top = Math.max(0, start.top - rect.top - 48);
        setSelectionCoords({ top, left: Math.max(0, clampedLeft) });
      } catch {
        setSelectionCoords(null);
      }
    };

    editor.on("selectionUpdate", updateSelectionPosition);
    return () => {
      editor.off("selectionUpdate", updateSelectionPosition);
    };
  }, [editor, readOnly]);

  // Реактивное состояние активных форматов для подсветки кнопок EditingIsland.
  const formatState = useEditorState({
    editor,
    selector: (ctx) => {
      const ed = ctx.editor;
      if (!ed) {
        return {
          bold: false,
          italic: false,
          underline: false,
          strike: false,
          code: false,
          link: false,
          style: "p" as TextStyleId,
          list: "" as "" | ListStyleId,
          hasSelection: false,
        };
      }
      const style: TextStyleId = ed.isActive("heading", { level: 1 })
        ? "h1"
        : ed.isActive("heading", { level: 2 })
          ? "h2"
          : ed.isActive("heading", { level: 3 })
            ? "h3"
            : ed.isActive("blockquote")
              ? "quote"
              : ed.isActive("codeBlock")
                ? "code"
                : "p";
      const list: "" | ListStyleId = ed.isActive("taskList")
        ? "todo"
        : ed.isActive("orderedList")
          ? "ol"
          : ed.isActive("bulletList")
            ? "ul"
            : "";
      return {
        bold: ed.isActive("bold"),
        italic: ed.isActive("italic"),
        underline: ed.isActive("underline"),
        strike: ed.isActive("strike"),
        code: ed.isActive("code"),
        link: ed.isActive("link"),
        style,
        list,
        hasSelection: !ed.state.selection.empty,
      };
    },
  });

  // Закрытие поповеров по Escape и запрос автодополнения по Ctrl+Space / Tab.
  const requestAutocomplete = useCallback(() => {
    if (!editor || !autocompleteEnabled || readOnly) return;
    if (
      !isApiEnabled() ||
      !document.folderId ||
      !isUuid(document.folderId) ||
      !isUuid(document.id)
    ) {
      return;
    }
    const { from } = editor.state.selection;
    const prefix = editor.state.doc.textBetween(0, from, "\n");
    const suffix = editor.state.doc.textBetween(
      from,
      editor.state.doc.content.size,
      "\n"
    );
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;

    void streamDocumentAutocompleteRemote(
      document.folderId,
      document.id,
      {
        text_before_cursor: prefix.slice(-600),
        text_after_cursor: suffix.slice(0, 300),
      },
      (_event, accumulated) => {
        if (accumulated.trim()) {
          setGhostSuggestion(accumulated);
        }
      },
      controller.signal
    )
      .then((finalText) => {
        if (finalText.trim()) {
          setGhostSuggestion(finalText);
        }
      })
      .catch(() => undefined);
  }, [autocompleteEnabled, document.folderId, document.id, editor, readOnly]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (activePopover !== "none") {
          setActivePopover("none");
        }
        if (ghostSuggestion) {
          setGhostSuggestion(null);
        }
        return;
      }
      if (event.key === "Tab" && ghostSuggestion && editor) {
        event.preventDefault();
        editor.chain().focus().insertContent(ghostSuggestion).run();
        setGhostSuggestion(null);
        showToast("Подсказка вставлена");
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.code === "Space") {
        event.preventDefault();
        requestAutocomplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePopover, editor, ghostSuggestion, requestAutocomplete, showToast]);

  const keepFocus = (event: ReactMouseEvent) => {
    event.preventDefault();
  };

  const toggleInlineFormat = (format: InlineFormatId) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (format === "bold") chain.toggleBold().run();
    else if (format === "italic") chain.toggleItalic().run();
    else if (format === "underline") chain.toggleUnderline().run();
    else if (format === "strike") chain.toggleStrike().run();
    else chain.toggleCode().run();
  };

  const applyTextStyle = (style: TextStyleId) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (style === "p") chain.setParagraph().run();
    else if (style === "h1") chain.toggleHeading({ level: 1 }).run();
    else if (style === "h2") chain.toggleHeading({ level: 2 }).run();
    else if (style === "h3") chain.toggleHeading({ level: 3 }).run();
    else if (style === "quote") chain.toggleBlockquote().run();
    else chain.toggleCodeBlock().run();
    setActivePopover("none");
  };

  const applyListStyle = (list: ListStyleId) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (list === "ul") chain.toggleBulletList().run();
    else if (list === "ol") chain.toggleOrderedList().run();
    else chain.toggleTaskList().run();
    setActivePopover("none");
  };

  const insertBlock = (
    kind: "table" | "list" | "todo" | "code" | "quote" | "hr"
  ) => {
    if (!editor) return;
    const chain = editor.chain().focus();
    if (kind === "table") {
      chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
    } else if (kind === "list") {
      chain.toggleBulletList().run();
    } else if (kind === "todo") {
      chain.toggleTaskList().run();
    } else if (kind === "code") {
      chain.toggleCodeBlock().run();
    } else if (kind === "quote") {
      chain.toggleBlockquote().run();
    } else {
      chain.setHorizontalRule().run();
    }
    setActivePopover("none");
  };

  const runAiInstruction = (instruction: string) => {
    if (!editor || !instruction.trim() || aiBusy) return;
    const { from, to, empty } = editor.state.selection;
    const selectedText = empty
      ? ""
      : editor.state.doc.textBetween(from, to, "\n");
    const prevMarkdown = editor.getMarkdown();
    setActivePopover("none");
    setAiPrompt("");

    if (
      !isApiEnabled() ||
      !document.folderId ||
      !isUuid(document.folderId) ||
      !isUuid(document.id)
    ) {
      showToast(`ИИ-действие доступно при подключении к API: ${instruction}`);
      return;
    }

    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiBusy(true);

    void streamDocumentInlineRemote(
      document.folderId,
      document.id,
      {
        instruction: instruction.trim(),
        document_markdown: prevMarkdown,
        selection: selectedText || undefined,
      },
      () => undefined,
      controller.signal
    )
      .then((finalText) => {
        const cleaned = finalText.trim();
        if (!cleaned) return;
        if (!empty) {
          editor
            .chain()
            .focus()
            .insertContentAt({ from, to }, cleaned, {
              contentType: "markdown",
            })
            .run();
        } else {
          editor.commands.setContent(cleaned, {
            contentType: "markdown",
          });
        }
        flushSave(editor.getMarkdown());
        showToast(`Применено: ${instruction.trim()}`, {
          label: "Отменить",
          onSelect: () => {
            editor.commands.setContent(prevMarkdown, {
              contentType: "markdown",
            });
            flushSave(prevMarkdown);
          },
        });
      })
      .catch(() => {
        showToast("Не удалось выполнить ИИ-действие");
      })
      .finally(() => {
        setAiBusy(false);
      });
  };

  const handleApplyLink = () => {
    if (!editor) return;
    const trimmed = linkDraft.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setActivePopover("none");
      showToast("Ссылка убрана");
      return;
    }
    const href = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
    setActivePopover("none");
    setLinkDraft("");
    showToast("Ссылка добавлена");
  };

  const handleCreateComment = () => {
    const trimmed = composeDraft.trim();
    if (!trimmed) return;
    const selectionQuote =
      editor && !editor.state.selection.empty
        ? editor.state.doc.textBetween(
            editor.state.selection.from,
            editor.state.selection.to,
            " "
          )
        : document.title;
    const threadId = `comment-${document.id}-${Date.now()}`;
    const thread = createUserCommentThread({
      id: threadId,
      messageId: `${threadId}-m1`,
      quote: selectionQuote,
      anchorFrom: editor?.state.selection.from ?? 0,
      anchorTo: editor?.state.selection.to ?? selectionQuote.length,
      rawText: trimmed,
      agents: availableAgents,
    });
    const nextThread: DocumentCommentThread = thread.agent
      ? {
          ...thread,
          status: "unread",
          messages: [
            ...thread.messages,
            buildMockAgentCommentReply({
              id: `${threadId}-agent-reply`,
              agentName: thread.agent.name,
              agentInitial: thread.agent.initial,
              agentTone: thread.agent.tone,
              quote: thread.quote,
              prompt: thread.messages[0]?.text ?? trimmed,
            }),
          ],
        }
      : thread;
    onAddCommentThread?.(nextThread);
    setComposeDraft("");
    setActivePopover("none");
    showToast(
      thread.agent
        ? `${thread.agent.name} ответил в комментарии`
        : "Комментарий добавлен"
    );
  };

  const renderEditingIsland = (floating: boolean) => (
    <div
      className={cn(
        floating
          ? "absolute z-20 leading-[var(--leading-normal)] max-md:static max-md:mb-[var(--space-3)]"
          : "sticky top-0 z-10 mb-[var(--space-4)] inline-block max-w-full"
      )}
      style={
        floating && selectionCoords
          ? { top: selectionCoords.top, left: selectionCoords.left }
          : undefined
      }
    >
      <EditingIsland
        ariaLabel="Островок редактирования"
        className="max-w-full overflow-x-auto max-md:w-full max-md:rounded-lg"
      >
        <EditingIslandButton
          icon="quick-actions"
          active={activePopover === "ai" || aiBusy}
          aria-label="Быстрые действия ИИ"
          aria-haspopup="menu"
          aria-expanded={activePopover === "ai"}
          onMouseDown={keepFocus}
          onClick={() =>
            setActivePopover((prev) => (prev === "ai" ? "none" : "ai"))
          }
        />
        <EditingIslandButton
          icon="comment"
          active={activePopover === "comment"}
          aria-label="Комментарий"
          aria-expanded={activePopover === "comment"}
          onMouseDown={keepFocus}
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
          onMouseDown={keepFocus}
          onClick={() =>
            setActivePopover((prev) => (prev === "plus" ? "none" : "plus"))
          }
        />
        <EditingIslandButton
          active={activePopover === "style"}
          aria-label="Стиль текста"
          aria-haspopup="menu"
          aria-expanded={activePopover === "style"}
          onMouseDown={keepFocus}
          onClick={() =>
            setActivePopover((prev) => (prev === "style" ? "none" : "style"))
          }
        >
          <span aria-hidden="true" className="before:content-['тТ']" />
          <Icon name="chevron-down" size="xs" aria-hidden />
        </EditingIslandButton>
        <IslandDivider />
        {INLINE_FORMAT_BUTTONS.map((btn) => (
          <EditingIslandButton
            key={btn.label}
            format={btn.format}
            active={Boolean(formatState?.[btn.format])}
            aria-label={btn.tip}
            onMouseDown={keepFocus}
            onClick={() => toggleInlineFormat(btn.format)}
          >
            <span aria-hidden="true">{btn.label}</span>
          </EditingIslandButton>
        ))}
        <IslandDivider />
        <EditingIslandButton
          active={activePopover === "list" || Boolean(formatState?.list)}
          aria-label="Список"
          aria-haspopup="menu"
          aria-expanded={activePopover === "list"}
          onMouseDown={keepFocus}
          onClick={() =>
            setActivePopover((prev) => (prev === "list" ? "none" : "list"))
          }
        >
          <Icon name="list" size="lg" aria-hidden />
          <Icon name="chevron-down" size="xs" aria-hidden />
        </EditingIslandButton>
        <IslandDivider />
        <EditingIslandButton
          icon="link"
          active={activePopover === "link" || Boolean(formatState?.link)}
          aria-label="Ссылка"
          onMouseDown={keepFocus}
          onClick={() => {
            if (activePopover === "link") {
              setActivePopover("none");
              return;
            }
            const currentHref =
              (editor?.getAttributes("link").href as string | undefined) ?? "";
            setLinkDraft(currentHref);
            setActivePopover("link");
          }}
        />
        <EditingIslandButton
          format="cite"
          aria-label="Ссылка на источник"
          onMouseDown={keepFocus}
          onClick={() => {
            if (!editor) return;
            editor.chain().focus().insertContent(` [${citationSeq}]`).run();
            setCitationSeq((prev) => prev + 1);
            showToast("Добавлена ссылка на источник");
          }}
        >
          <span aria-hidden="true" className="before:content-['[1]']" />
        </EditingIslandButton>
      </EditingIsland>

      {activePopover === "ai" ? (
        <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-30 flex w-[var(--dialog-w)] max-w-[calc(100vw-var(--space-6))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              runAiInstruction(aiPrompt);
            }}
            className="flex items-center gap-[var(--space-1-5)] border-b border-line px-[var(--space-2-5)] py-[var(--space-2)]"
          >
            <Icon
              name="sparkles"
              size="sm"
              className="shrink-0 text-accent"
              aria-hidden
            />
            <input
              type="text"
              value={aiPrompt}
              onChange={(event) => setAiPrompt(event.target.value)}
              placeholder="Попросить ИИ изменить текст…"
              aria-label="Инструкция для ИИ"
              autoFocus
              className="min-w-0 flex-1 border-0 bg-transparent text-ui-row text-ink outline-none placeholder:text-faint"
            />
            <button
              type="submit"
              disabled={!aiPrompt.trim() || aiBusy}
              className="inline-flex h-[var(--seg-h)] cursor-pointer items-center rounded-sm border-0 bg-accent px-[var(--space-2)] text-[length:var(--text-xs)] font-medium text-surface disabled:cursor-default disabled:opacity-40"
            >
              Применить
            </button>
          </form>
          <MenuSurface
            aria-label="Быстрые действия ИИ"
            className="w-full border-0 shadow-none"
            items={[
              ...AI_QUICK_ACTIONS.map((action) => ({
                id: action.id,
                icon: action.icon,
                label: action.label,
                onClick: () => runAiInstruction(action.label),
              })),
              ...(autocompleteEnabled
                ? [
                    {
                      id: "continue",
                      icon: "arrow-right" as IconName,
                      label: "Продолжить текст",
                      meta: "Ctrl+Space",
                      onClick: () => {
                        setActivePopover("none");
                        requestAutocomplete();
                      },
                    },
                  ]
                : []),
            ]}
          />
        </div>
      ) : null}

      {activePopover === "plus" ? (
        <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-[calc(var(--control-lg)*2+var(--space-2))] z-30">
          <MenuSurface
            aria-label="Вставить блок"
            className="w-[var(--popover-w)]"
            items={INSERT_BLOCK_OPTIONS.map((opt) => ({
              id: opt.kind,
              icon: opt.icon,
              label: opt.label,
              meta: opt.meta,
              onClick: () => insertBlock(opt.kind),
            }))}
          />
        </div>
      ) : null}

      {activePopover === "style" ? (
        <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-[calc(var(--control-lg)*3+var(--space-2))] z-30">
          <MenuSurface
            aria-label="Стиль текста"
            className="w-[var(--popover-w)]"
            items={TEXT_STYLE_OPTIONS.map((opt) => ({
              id: opt.id,
              icon: opt.icon,
              label: opt.label,
              meta: formatState?.style === opt.id ? undefined : opt.meta,
              active: formatState?.style === opt.id,
              selected: formatState?.style === opt.id,
              onClick: () => applyTextStyle(opt.id),
            }))}
          />
        </div>
      ) : null}

      {activePopover === "list" ? (
        <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] right-0 z-30">
          <MenuSurface
            aria-label="Список"
            className="w-[var(--popover-w)]"
            items={LIST_STYLE_OPTIONS.map((opt) => ({
              id: opt.id,
              icon: opt.icon,
              label: opt.label,
              meta: formatState?.list === opt.id ? undefined : opt.meta,
              active: formatState?.list === opt.id,
              selected: formatState?.list === opt.id,
              onClick: () => applyListStyle(opt.id),
            }))}
          />
        </div>
      ) : null}

      {activePopover === "link" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleApplyLink();
          }}
          className="ds-pop-in absolute top-[calc(100%+var(--space-1))] right-0 z-30 flex w-[var(--popover-w)] items-center gap-[var(--space-1-5)] rounded-lg border border-line-strong bg-surface p-[var(--space-2)] shadow-pop"
        >
          <input
            type="text"
            value={linkDraft}
            onChange={(event) => setLinkDraft(event.target.value)}
            placeholder="https://example.com"
            aria-label="URL ссылки"
            autoFocus
            className="min-w-0 flex-1 rounded-sm border border-line-control bg-bg px-[var(--space-2)] py-[var(--space-1)] text-ui-row text-ink outline-none focus:border-accent"
          />
          <button
            type="submit"
            className="inline-flex h-[var(--seg-h)] cursor-pointer items-center rounded-sm border-0 bg-accent px-[var(--space-2)] text-[length:var(--text-xs)] font-medium text-surface"
          >
            OK
          </button>
        </form>
      ) : null}

      {activePopover === "comment" ? (
        <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-30">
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
  );

  const showFloatingSelectionIsland =
    !readOnly && Boolean(selectionCoords && formatState?.hasSelection);

  return (
    <div ref={containerRef} className="relative">
      {!readOnly ? renderEditingIsland(showFloatingSelectionIsland) : null}

      <EditorContent editor={editor} />

      {ghostSuggestion && !readOnly ? (
        <div
          onClick={() => {
            if (!editor) return;
            editor.chain().focus().insertContent(ghostSuggestion).run();
            setGhostSuggestion(null);
            showToast("Подсказка вставлена");
          }}
          className="mt-[var(--space-2)] inline-flex cursor-pointer items-center gap-[var(--space-2)] rounded-sm bg-bg px-[var(--space-2-5)] py-[var(--space-1-5)] text-[length:var(--text-sm)] text-subtle transition-colors hover:text-ink"
        >
          <span>{ghostSuggestion}</span>
          <Kbd>Tab</Kbd>
        </div>
      ) : null}
    </div>
  );
}
