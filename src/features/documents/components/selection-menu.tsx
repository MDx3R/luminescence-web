"use client";

import type { Editor, JSONContent } from "@tiptap/core";
import { createTable } from "@tiptap/extension-table";

import { Icon, type IconName } from "@/components/icon";
import { MenuContent, MenuItem } from "@/components/ui/menu";
import { TABLE_TITLE } from "@/features/documents/editor/document-table";
import {
  INLINE_ACTIONS,
  type InlineAction,
} from "@/features/documents/inline-actions";
import type { InlineActionId } from "@/features/documents/model";

/** Значки быстрых действий из набора. Короче и длиннее — углы, проще — буква. */
const ACTION_ICON: Record<InlineActionId, IconName> = {
  rephrase: "refresh-cw",
  shorten: "minimize-2",
  expand: "maximize-2",
  academic: "graduation-cap",
  simpler: "type",
  translate: "languages",
  cite: "quote",
};

function ActionGlyph({ id }: { id: InlineActionId }) {
  return <Icon name={ACTION_ICON[id]} size="md" />;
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
      className="rounded-card border-border-strong shadow-popover w-[260px] border bg-surface p-1.5"
    >
      <div className="text-meta text-edge flex items-center gap-1.5 px-2 pt-1.5 pb-1">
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
          className="hover:bg-chrome flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onAction(action)}
        >
          <span className="text-muted-foreground inline-flex size-6 shrink-0 items-center justify-center">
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
          className="data-highlighted:bg-chrome gap-2.5 rounded-lg px-2 py-1.5"
          onClick={() => insertAfterBlock(editor, item.block(editor))}
        >
          <span className="bg-chrome text-muted-foreground inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] font-mono text-[11px] font-medium">
            {item.icon}
          </span>
          <span className="min-w-0 flex-1">{item.label}</span>
          <span className="text-edge font-mono text-[11px]">{item.hint}</span>
        </MenuItem>
      ))}
    </MenuContent>
  );
}
