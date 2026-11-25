"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { type RefObject, useEffect, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";

type Heading = { pos: number; level: number; text: string };

/** Отступ пункта по уровню заголовка. */
const LEVEL_INDENT: Record<number, string> = {
  1: "pl-2.5",
  2: "pl-6",
  3: "pl-9",
};

/** Заголовок текущий, пока он выше верхней трети видимой области. */
const CURRENT_LINE = 1 / 3;

function sameHeadings(a: Heading[], b: Heading[] | null): boolean {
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

function useHeadings(editor: Editor): Heading[] {
  return useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const headings: Heading[] = [];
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
  headings: Heading[],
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
        className="data-popup-open:bg-active data-popup-open:text-foreground"
      >
        <Icon name="list" size="md" />
      </IconButton>
      <MenuContent align="end" aria-label="Оглавление" className="w-[280px]">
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
                "py-1.5 pr-2",
                LEVEL_INDENT[heading.level],
                heading.level === 1 && "font-semibold",
                isCurrent &&
                  "bg-chrome font-medium shadow-[inset_2px_0_0_var(--color-accent)]"
              )}
            >
              <span className="truncate">{heading.text}</span>
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}
