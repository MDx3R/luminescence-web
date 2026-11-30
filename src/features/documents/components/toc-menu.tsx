"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { type RefObject, useEffect, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

export type TocHeading = { pos: number; level: number; text: string };

/** Отступ пункта по уровню заголовка. */
const LEVEL_INDENT: Record<number, string> = {
  2: "pl-[var(--space-5)]",
  3: "pl-[var(--space-8)]",
};

const tocPanelClassName =
  "flex w-[var(--sidebar-w)] flex-col gap-[var(--space-0-5)] rounded-lg border border-line-strong bg-surface p-[var(--space-1-5)] shadow-pop";

function tocRowClassName(level: number, isCurrent: boolean): string {
  return cn(
    "flex w-full cursor-pointer items-center rounded-sm border-0 bg-transparent px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ui-row text-muted hover:bg-hover",
    LEVEL_INDENT[level],
    isCurrent && "bg-selected font-medium text-ink"
  );
}

/** Заголовок текущий, пока он выше верхней трети видимой области. */
const CURRENT_LINE = 1 / 3;

function sameHeadings(a: TocHeading[], b: TocHeading[] | null): boolean {
  return (
    !!b &&
    a.length === b.length &&
    a.every(
      (heading, index) =>
        heading.pos === b[index]?.pos &&
        heading.level === b[index]?.level &&
        heading.text === b[index]?.text
    )
  );
}

function useHeadings(editor: Editor): TocHeading[] {
  return useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const headings: TocHeading[] = [];
      current.state.doc.forEach((node, pos) => {
        if (node.type.name !== "heading") return;
        headings.push({
          pos,
          level: Number(node.attrs.level),
          text: node.textContent,
        });
      });
      return headings;
    },
    equalityFn: sameHeadings,
  });
}

/** Заголовок, до которого дочитан текст: подсвечивается в оглавлении. */
function useCurrentHeading(
  editor: Editor,
  headings: TocHeading[],
  scrollRef: RefObject<HTMLElement | null>
): number | undefined {
  const [current, setCurrent] = useState<number>();

  useEffect(() => {
    const container = scrollRef.current;
    // Редактор скрытой страницы уничтожен; при возврате придёт новый.
    if (!container || editor.isDestroyed) return;
    function update() {
      if (!container) return;
      const box = container.getBoundingClientRect();
      const line = box.top + box.height * CURRENT_LINE;
      let found = headings[0]?.pos;
      for (const heading of headings) {
        const dom = editor.view.nodeDOM(heading.pos);
        if (
          dom instanceof HTMLElement &&
          dom.getBoundingClientRect().top <= line
        ) {
          found = heading.pos;
        }
      }
      setCurrent(found);
    }
    update();
    container.addEventListener("scroll", update, { passive: true });
    return () => container.removeEventListener("scroll", update);
  }, [editor, headings, scrollRef]);

  return current;
}

type TocMenuProps = {
  scrollRef: RefObject<HTMLElement | null>;
  disabled: boolean;
};

/** Оглавление: заголовки документа, клик прокручивает к заголовку. */
export function TocMenu({
  editor,
  ...props
}: TocMenuProps & { editor: Editor | null }) {
  // Редактор создаётся после гидратации; до этого оглавлению нечего показать.
  if (!editor) {
    return (
      <IconButton label="Оглавление" disabled>
        <Icon name="list" size="md" />
      </IconButton>
    );
  }
  return <EditorTocMenu editor={editor} {...props} />;
}

type TocPopoverProps = {
  headings: TocHeading[];
  currentPos?: number;
  onSelect?: (heading: TocHeading) => void;
  className?: string;
};

/** Список заголовков документа в поповере оглавления. */
export function TocPopover({
  headings,
  currentPos,
  onSelect,
  className,
}: TocPopoverProps) {
  return (
    <div
      role="menu"
      aria-label="Оглавление"
      className={cn(tocPanelClassName, className)}
    >
      {headings.map((heading) => {
        const isCurrent = heading.pos === currentPos;
        return (
          <button
            key={heading.pos}
            type="button"
            role="menuitem"
            aria-current={isCurrent || undefined}
            onClick={() => onSelect?.(heading)}
            className={tocRowClassName(heading.level, isCurrent)}
          >
            <span className="min-w-0 flex-1 truncate">{heading.text}</span>
          </button>
        );
      })}
    </div>
  );
}

function EditorTocMenu({
  editor,
  scrollRef,
  disabled,
}: TocMenuProps & { editor: Editor }) {
  const headings = useHeadings(editor);
  const current = useCurrentHeading(editor, headings, scrollRef);

  return (
    <Menu>
      <IconButton
        render={<MenuTrigger />}
        label="Оглавление"
        disabled={disabled || headings.length === 0}
        className="data-popup-open:bg-selected data-popup-open:text-ink"
      >
        <Icon name="list" size="md" />
      </IconButton>
      <MenuContent
        align="end"
        aria-label="Оглавление"
        className="w-[var(--sidebar-w)] gap-[var(--space-0-5)] p-[var(--space-1-5)]"
      >
        {headings.map((heading) => {
          const isCurrent = heading.pos === current;
          return (
            <MenuItem
              key={heading.pos}
              aria-current={isCurrent || undefined}
              onClick={() => {
                if (editor.isDestroyed) return;
                const dom = editor.view.nodeDOM(heading.pos);
                if (dom instanceof HTMLElement) {
                  dom.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }}
              className={cn(
                "h-auto py-[var(--space-1-5)]",
                tocRowClassName(heading.level, isCurrent)
              )}
            >
              <span className="min-w-0 flex-1 truncate">{heading.text}</span>
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}
