"use client";

import { TaskItem, TaskList } from "@tiptap/extension-list";
import { TableKit } from "@tiptap/extension-table";
import { Markdown } from "@tiptap/markdown";
import { type EditorState, TextSelection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";

import { AgentChange } from "@/features/documents/editor/agent-change";
import {
  ChatEdit,
  type ChatEditStatus,
  chatEditKey,
} from "@/features/documents/editor/chat-edit";
import { Citation } from "@/features/documents/editor/citation";
import { Completion } from "@/features/documents/editor/completion";
import {
  DocumentTableView,
  TableEditorBridge,
  TableTitle,
} from "@/features/documents/editor/document-table";
import { FragmentNoteMark } from "@/features/documents/editor/fragment-note";
import { HeadingMarker } from "@/features/documents/editor/heading-marker";
import { InlineEdit } from "@/features/documents/editor/inline-edit";
import { SourceNote } from "@/features/documents/editor/source-note";
import { TextSelectionPaint } from "@/features/documents/editor/text-selection";
import type { DocumentText, PendingChatEdit } from "@/features/documents/model";

type DocumentEditorOptions = {
  text: DocumentText;
  label: string;
  pendingEdit?: PendingChatEdit;
  note?: string;
  autocomplete: boolean;
  /** Текст изменён правкой пользователя: не откатом и не возвратом правки из чата. */
  onEdit: () => void;
  /** Состояние правки из чата после каждой транзакции: null — её нет в тексте. */
  onChatEditChange?: (status: ChatEditStatus | null) => void;
};

/**
 * Редактор текста документа или источника: живой Markdown со ссылками
 * на источники, автодополнением, ИИ-правкой фрагмента и правкой из чата.
 * Курсор сначала стоит в конце текста, где ассистент предлагает продолжение.
 */
export function useDocumentEditor({
  text,
  label,
  pendingEdit,
  note,
  autocomplete,
  onEdit,
  onChatEditChange,
}: DocumentEditorOptions) {
  // Обработчики меняются с каждым рендером, а редактор вызывает их из своих
  // событий, а не из эффектов, поэтому они читаются через ref.
  const handlers = useRef({ onEdit, onChatEditChange });
  useEffect(() => {
    handlers.current = { onEdit, onChatEditChange };
  });
  // Ушедшую страницу Next прячет, не размонтируя, а useEditor при этом
  // уничтожает редактор и при возврате создаёт новый. Последнее состояние
  // переносится в новый редактор: текст, курсор, правка из чата и ИИ-правка.
  const lastState = useRef<EditorState | null>(null);
  // Набор расширений не меняется, пока экран открыт: иначе useEditor
  // переустанавливал бы настройки редактора на каждом рендере.
  const [extensions] = useState(() => [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: { openOnClick: false },
    }),
    TableKit.configure({
      table: {
        resizable: false,
        cellMinWidth: 60,
        View: DocumentTableView,
      },
    }),
    TableTitle,
    TableEditorBridge,
    TaskList,
    TaskItem.configure({
      nested: true,
      a11y: {
        checkboxLabel: (node) =>
          node.textContent ? `Пункт: ${node.textContent}` : "Пункт чек-листа",
      },
    }),
    Markdown,
    Citation.configure({ sources: text.citations }),
    HeadingMarker,
    FragmentNoteMark,
    Completion.configure({ text: text.completion }),
    InlineEdit,
    AgentChange.configure({ changes: text.agentChanges ?? [] }),
    TextSelectionPaint,
    ChatEdit.configure({ edit: pendingEdit }),
    SourceNote.configure({ text: note }),
  ]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions,
    content: text.markdown,
    contentType: "markdown",
    editorProps: {
      attributes: { class: "document-prose", "aria-label": label },
    },
    onMount: ({ editor: mounted }) => {
      const previous = lastState.current;
      if (previous) {
        mounted.view.updateState(
          previous.reconfigure({ plugins: mounted.state.plugins })
        );
      } else {
        mounted.commands.seedAgentChanges();
        mounted.commands.setTextSelection(
          TextSelection.atEnd(mounted.state.doc).from
        );
      }
      lastState.current = mounted.state;
      handlers.current.onChatEditChange?.(
        chatEditKey.getState(mounted.state)?.status ?? null
      );
    },
    onTransaction: ({ editor: current }) => {
      lastState.current = current.state;
      handlers.current.onChatEditChange?.(
        chatEditKey.getState(current.state)?.status ?? null
      );
    },
    onUpdate: ({ transaction }) => {
      if (!transaction.getMeta(chatEditKey)) handlers.current.onEdit();
    },
  });

  useEffect(() => {
    // При возврате на страницу эффекты срабатывают раньше, чем useEditor
    // подменит уничтоженный редактор новым.
    if (!editor || editor.isDestroyed) return;
    editor.commands.setCompletionEnabled(autocomplete);
  }, [editor, autocomplete]);

  return editor;
}
