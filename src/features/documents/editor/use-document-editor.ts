"use client";

import { Markdown } from "@tiptap/markdown";
import { TextSelection } from "@tiptap/pm/state";
import { useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useEffect, useRef, useState } from "react";

import {
  ChatEdit,
  type ChatEditStatus,
  chatEditKey,
} from "@/features/documents/editor/chat-edit";
import { Citation } from "@/features/documents/editor/citation";
import { Completion } from "@/features/documents/editor/completion";
import { HeadingMarker } from "@/features/documents/editor/heading-marker";
import { InlineEdit } from "@/features/documents/editor/inline-edit";
import { SourceNote } from "@/features/documents/editor/source-note";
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
 * Курсор ставится в конец текста, где ассистент предлагает продолжение.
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
  // Набор расширений не меняется, пока экран открыт: иначе useEditor
  // переустанавливал бы настройки редактора на каждом рендере.
  const [extensions] = useState(() => [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: { openOnClick: false },
    }),
    Markdown,
    Citation.configure({ sources: text.citations }),
    HeadingMarker,
    Completion.configure({ text: text.completion }),
    InlineEdit,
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
    onCreate: ({ editor: created }) => {
      created.commands.setTextSelection(
        TextSelection.atEnd(created.state.doc).from
      );
      handlers.current.onChatEditChange?.(
        chatEditKey.getState(created.state)?.status ?? null
      );
    },
    onTransaction: ({ editor: current }) => {
      handlers.current.onChatEditChange?.(
        chatEditKey.getState(current.state)?.status ?? null
      );
    },
    onUpdate: ({ transaction }) => {
      if (!transaction.getMeta(chatEditKey)) handlers.current.onEdit();
    },
  });

  useEffect(() => {
    editor?.commands.setCompletionEnabled(autocomplete);
  }, [editor, autocomplete]);

  return editor;
}
