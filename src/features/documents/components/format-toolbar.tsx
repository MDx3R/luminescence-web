"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Link2 } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useState,
} from "react";

import { AssistantSparkIcon } from "@/components/icons";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CitationNumber } from "@/features/chats/components/citation";
import type { CitedSource } from "@/features/chats/model";
import { cn } from "@/lib/utils";

type MarkName = "bold" | "italic" | "strike" | "code";

const MARKS: { name: MarkName; label: string; glyph: ReactNode }[] = [
  {
    name: "bold",
    label: "Жирный · Ctrl+B",
    glyph: <span className="font-semibold">B</span>,
  },
  {
    name: "italic",
    label: "Курсив · Ctrl+I",
    glyph: <span className="font-serif italic">I</span>,
  },
  {
    name: "strike",
    label: "Зачёркнутый",
    glyph: <span className="line-through">S</span>,
  },
  {
    name: "code",
    label: "Код",
    glyph: <span className="font-mono text-meta">{"</>"}</span>,
  },
];

/**
 * Тёмная панель над выделением: оформление, ссылка, ссылка на источник
 * и вызов ассистента. Кнопки не забирают фокус у текста, чтобы выделение
 * оставалось видимым.
 */
export function FormatToolbar({
  editor,
  citations,
  onPopupChange,
  onAsk,
  style,
}: {
  editor: Editor;
  citations: CitedSource[];
  /** Пока открыто окно ссылки или список источников, панель не прячется. */
  onPopupChange: (open: boolean) => void;
  onAsk: () => void;
  style: ComponentProps<"div">["style"];
}) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      link: current.isActive("link"),
    }),
  });

  return (
    <div
      role="toolbar"
      aria-label="Форматирование"
      style={style}
      className="absolute z-20 flex items-center gap-px rounded-lg bg-foreground p-[3px] shadow-dark"
    >
      {MARKS.map((mark) => (
        <ToolbarButton
          key={mark.name}
          label={mark.label}
          pressed={active[mark.name]}
          onClick={() => editor.chain().focus().toggleMark(mark.name).run()}
        >
          {mark.glyph}
        </ToolbarButton>
      ))}
      <ToolbarSeparator />
      <LinkButton
        editor={editor}
        pressed={active.link}
        onOpenChange={onPopupChange}
      />
      <CitationButton
        editor={editor}
        citations={citations}
        onOpenChange={onPopupChange}
      />
      <ToolbarButton
        label="Комментарии к тексту появятся позже"
        aria-disabled
        className="cursor-not-allowed opacity-50 hover:bg-transparent"
      >
        “ ”
      </ToolbarButton>
      <ToolbarSeparator />
      <ToolbarButton
        label="Спросить ассистента · Ctrl+J"
        onClick={onAsk}
        className="gap-[5px] bg-toolbar-raised px-2 text-label text-toolbar-accent"
      >
        <AssistantSparkIcon className="size-[13px]" />
        ИИ
      </ToolbarButton>
    </div>
  );
}

function ToolbarSeparator() {
  return (
    <span aria-hidden className="mx-[3px] h-4 w-px bg-toolbar-separator" />
  );
}

type ToolbarButtonProps = Omit<
  ComponentProps<typeof TooltipTrigger>,
  "children"
> & {
  label: string;
  pressed?: boolean;
  children: ReactNode;
};

function ToolbarButton({
  label,
  pressed,
  className,
  children,
  ...props
}: ToolbarButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label}
        aria-pressed={pressed}
        // Фокус остаётся в тексте: иначе выделение пропадёт.
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          "inline-flex h-7 min-w-7 cursor-pointer items-center justify-center rounded-[5px] px-1.5 text-title text-chrome hover:bg-toolbar-hover aria-pressed:bg-toolbar-pressed",
          className
        )}
        {...props}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}

/** Ссылка на адрес: поле в окне под кнопкой; пустой адрес снимает ссылку. */
function LinkButton({
  editor,
  pressed,
  onOpenChange,
}: {
  editor: Editor;
  pressed: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [href, setHref] = useState("");
  const [open, setOpen] = useState(false);

  function changeOpen(next: boolean) {
    if (next) setHref(String(editor.getAttributes("link").href ?? ""));
    setOpen(next);
    onOpenChange(next);
  }

  // Ctrl+K в тексте открывает окно ссылки, пока панель над выделением.
  useEffect(() => {
    if (editor.isDestroyed) return;
    const text = editor.view.dom;
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.code === "KeyK") {
        event.preventDefault();
        changeOpen(true);
      }
    }
    text.addEventListener("keydown", handleKeyDown);
    return () => text.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <ToolbarButton
        render={<PopoverTrigger />}
        label="Ссылка · Ctrl+K"
        pressed={pressed}
      >
        <Link2 className="size-3.5" />
      </ToolbarButton>
      <PopoverContent side="top" className="w-72 p-2">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const chain = editor.chain().focus().extendMarkRange("link");
            if (href.trim()) chain.setLink({ href: href.trim() }).run();
            else chain.unsetLink().run();
            changeOpen(false);
          }}
          className="flex items-center gap-1.5"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Адрес ссылки</span>
            <input
              autoFocus
              type="url"
              value={href}
              onChange={(event) => setHref(event.target.value)}
              placeholder="https://…"
              className="h-7 w-full rounded-md border border-input bg-surface px-2 text-label outline-none focus:border-accent-border"
            />
          </label>
          <button
            type="submit"
            className="h-7 cursor-pointer rounded-md bg-foreground px-2.5 text-label font-medium text-background hover:bg-foreground/85"
          >
            {href.trim() || !pressed ? "Готово" : "Убрать"}
          </button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

/** Ссылка на источник: «[n]» после выделения, источник из списка документа. */
function CitationButton({
  editor,
  citations,
  onOpenChange,
}: {
  editor: Editor;
  citations: CitedSource[];
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Menu onOpenChange={onOpenChange}>
      <ToolbarButton
        render={<MenuTrigger />}
        label="Ссылка на источник"
        disabled={citations.length === 0}
        className="font-mono text-meta disabled:cursor-not-allowed disabled:opacity-50"
      >
        [1]
      </ToolbarButton>
      <MenuContent side="top" aria-label="Источники документа" className="w-80">
        {citations.map((source, index) => (
          <MenuItem
            key={source.id}
            onClick={() =>
              editor
                .chain()
                .focus()
                .insertContentAt(editor.state.selection.to, {
                  type: "citation",
                  attrs: { number: index + 1 },
                })
                .run()
            }
          >
            <CitationNumber citation={index + 1} />
            <span className="min-w-0 flex-1 truncate">{source.name}</span>
            <span className="shrink-0 text-caption text-subtle-foreground">
              {source.location}
            </span>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
