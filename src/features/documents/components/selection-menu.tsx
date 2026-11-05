"use client";

import type { Editor, JSONContent } from "@tiptap/core";
import { createTable } from "@tiptap/extension-table";
import type { ReactNode } from "react";

import { MenuContent, MenuItem } from "@/components/ui/menu";
import { TABLE_TITLE } from "@/features/documents/editor/document-table";
import {
  INLINE_ACTIONS,
  type InlineAction,
} from "@/features/documents/inline-actions";
import type { InlineActionId } from "@/features/documents/model";

/** Значки быстрых действий — те же контуры, что в макете. */
const ACTION_PATHS: Record<InlineActionId, ReactNode> = {
  rephrase: (
    <>
      <path d="M20 12a8 8 0 1 1-2.3-5.6" />
      <path d="M20 4v4.5h-4.5" />
    </>
  ),
  shorten: (
    <>
      <path d="M5 7h14" />
      <path d="M5 12h9" />
      <path d="M5 17h5" />
    </>
  ),
  expand: (
    <>
      <path d="M5 7h14" />
      <path d="M5 12h14" />
      <path d="M5 17h6" />
      <path d="M17 15v6" />
      <path d="M14 18h6" />
    </>
  ),
  academic: (
    <>
      <path d="m3 9.5 9-4.5 9 4.5-9 4.5z" />
      <path d="M7 11.5V16c1.4 1.3 3.1 2 5 2s3.6-.7 5-2v-4.5" />
    </>
  ),
  simpler: (
    <>
      <path d="M6 19 12 5l6 14" />
      <path d="M8.5 14h7" />
    </>
  ),
  translate: (
    <>
      <path d="M4 6h9" />
      <path d="M8.5 4v2c0 4-2 7-4.5 8.5" />
      <path d="M6.5 10c1 2 3 3.5 5.5 4.5" />
      <path d="m13 20 4-9 4 9" />
      <path d="M14.5 17h5" />
    </>
  ),
  cite: (
    <>
      <path d="M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z" />
      <path d="M12 6.5v14" />
    </>
  ),
};

function ActionGlyph({ id }: { id: InlineActionId }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {ACTION_PATHS[id]}
    </svg>
  );
}

/**
 * Меню искры: агент сверху, затем действия. Выбор подставляет мок
 * в фрагмент. Это не тред и не заметка.
 */
export function QuickActionsMenu({
  assistant,
  onAction,
}: {
  assistant: { name: string; initial: string; tint: string; color: string };
  onAction: (action: InlineAction) => void;
}) {
  return (
    <div
      role="menu"
      aria-label="Быстрые действия ИИ"
      className="w-[260px] rounded-card border border-border-strong bg-surface p-1.5 shadow-popover"
    >
      <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-1 text-meta text-edge">
        <span
          aria-hidden
          className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] text-[9px] font-semibold"
          style={{ background: assistant.tint, color: assistant.color }}
        >
          {assistant.initial}
        </span>
        {assistant.name}
      </div>
      {INLINE_ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          role="menuitem"
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui hover:bg-chrome"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onAction(action)}
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground">
            <ActionGlyph id={action.id} />
          </span>
          <span className="flex-1">{action.label}</span>
        </button>
      ))}
    </div>
  );
}

const INSERTS: {
  label: string;
  icon: string;
  hint: string;
  block: (editor: Editor) => JSONContent | JSONContent[];
}[] = [
  {
    label: "Таблица",
    icon: "▦",
    hint: "|—|",
    block: (editor) => [
      {
        type: "paragraph",
        attrs: { tableTitle: true },
        content: [{ type: "text", text: TABLE_TITLE }],
      },
      createTable(editor.schema, 3, 3, true).toJSON(),
    ],
  },
  {
    label: "Маркированный список",
    icon: "•",
    hint: "-",
    block: () => ({
      type: "bulletList",
      content: [{ type: "listItem", content: [{ type: "paragraph" }] }],
    }),
  },
  {
    label: "Нумерованный список",
    icon: "1.",
    hint: "1.",
    block: () => ({
      type: "orderedList",
      content: [{ type: "listItem", content: [{ type: "paragraph" }] }],
    }),
  },
  {
    label: "Чек-лист",
    icon: "☐",
    hint: "- [ ]",
    block: () => ({
      type: "taskList",
      content: [
        {
          type: "taskItem",
          attrs: { checked: false },
          content: [{ type: "paragraph" }],
        },
      ],
    }),
  },
  {
    label: "Блок кода",
    icon: "{}",
    hint: "```",
    block: () => ({ type: "codeBlock" }),
  },
  {
    label: "Цитата",
    icon: "❝",
    hint: ">",
    block: () => ({
      type: "blockquote",
      content: [{ type: "paragraph" }],
    }),
  },
  {
    label: "Заголовок",
    icon: "H",
    hint: "##",
    block: () => ({ type: "heading", attrs: { level: 2 } }),
  },
  {
    label: "Разделитель",
    icon: "—",
    hint: "---",
    block: () => ({ type: "horizontalRule" }),
  },
  {
    label: "Формула",
    icon: "∑",
    hint: "$$",
    block: () => ({
      type: "paragraph",
      content: [{ type: "text", text: "$$" }],
    }),
  },
  {
    label: "Изображение",
    icon: "▣",
    hint: "![]",
    block: () => ({
      type: "paragraph",
      content: [{ type: "text", text: "![]()" }],
    }),
  },
];

/** Блок встаёт после абзаца, в котором стоит выделение. */
function insertAfterBlock(
  editor: Editor,
  content: JSONContent | JSONContent[]
) {
  const { $from } = editor.state.selection;
  const after = $from.depth > 0 ? $from.after(1) : $from.pos;
  editor.chain().focus().insertContentAt(after, content).run();
}

/** Меню «+»: таблица и остальные блоки макета. */
export function InsertMenu({
  editor,
  anchor,
}: {
  editor: Editor;
  anchor: HTMLElement | null;
}) {
  return (
    <MenuContent
      anchor={anchor}
      side="bottom"
      align="start"
      alignOffset={70}
      sideOffset={-2}
      aria-label="Вставить блок"
      className="w-[260px]"
    >
      {INSERTS.map((item) => (
        <MenuItem
          key={item.label}
          className="gap-2.5 rounded-lg px-2 py-1.5 data-highlighted:bg-chrome"
          onClick={() => insertAfterBlock(editor, item.block(editor))}
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-chrome font-mono text-[11px] font-medium text-muted-foreground">
            {item.icon}
          </span>
          <span className="min-w-0 flex-1">{item.label}</span>
          <span className="font-mono text-[11px] text-edge">{item.hint}</span>
        </MenuItem>
      ))}
    </MenuContent>
  );
}
