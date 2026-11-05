"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { ChevronDown } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { QuickActionsIcon } from "@/components/icons";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/components/ui/menu";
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
import {
  InsertMenu,
  QuickActionsMenu,
} from "@/features/documents/components/selection-menu";
import type { InlineAction } from "@/features/documents/inline-actions";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { cn } from "@/lib/utils";

type MarkName = "bold" | "italic" | "underline" | "strike" | "code";

const MARKS: { name: MarkName; label: string; glyph: ReactNode }[] = [
  {
    name: "bold",
    label: "Жирный · Ctrl+B",
    glyph: <span style={{ font: "600 14px var(--font-sans)" }}>B</span>,
  },
  {
    name: "italic",
    label: "Курсив · Ctrl+I",
    glyph: <span style={{ font: "italic 400 15px Georgia, serif" }}>I</span>,
  },
  {
    name: "underline",
    label: "Подчёркнутый · Ctrl+U",
    glyph: (
      <span
        style={{
          font: "400 14px var(--font-sans)",
          textDecoration: "underline",
        }}
      >
        U
      </span>
    ),
  },
  {
    name: "strike",
    label: "Зачёркнутый",
    glyph: (
      <span
        style={{
          font: "400 14px var(--font-sans)",
          textDecoration: "line-through",
        }}
      >
        S
      </span>
    ),
  },
  {
    name: "code",
    label: "Код",
    glyph: <span style={{ font: "500 13px var(--font-mono)" }}>{"{}"}</span>,
  },
];

const BLOCK_STYLES = [
  { value: "paragraph", label: "Обычный текст" },
  { value: "1", label: "Заголовок 1" },
  { value: "2", label: "Заголовок 2" },
  { value: "3", label: "Заголовок 3" },
] as const;

type BlockStyle = (typeof BLOCK_STYLES)[number]["value"];

function blockStyle(editor: Editor): BlockStyle {
  if (editor.isActive("heading", { level: 1 })) return "1";
  if (editor.isActive("heading", { level: 2 })) return "2";
  if (editor.isActive("heading", { level: 3 })) return "3";
  return "paragraph";
}

const LISTS = [
  {
    name: "bulletList",
    label: "Маркированный список",
    toggle: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    name: "orderedList",
    label: "Нумерованный список",
    toggle: (editor: Editor) =>
      editor.chain().focus().toggleOrderedList().run(),
  },
  {
    name: "taskList",
    label: "Чек-лист",
    toggle: (editor: Editor) => editor.chain().focus().toggleTaskList().run(),
  },
] as const;

/**
 * Белый островок над выделением: стиль, метки, списки, ссылка
 * и ссылка на источник. Кнопки не забирают фокус у текста.
 */
export function FormatToolbar({
  editor,
  citations,
  assistant,
  menuAnchor,
  onPopupChange,
  onAction,
  style,
}: {
  editor: Editor;
  citations: CitedSource[];
  assistant: { name: string; initial: string; tint: string; color: string };
  /** Абзац выделения: искра, «+» и комментарий открываются под ним. */
  menuAnchor: HTMLElement | null;
  /** Пока открыто окно ссылки или список источников, панель не прячется. */
  onPopupChange: (open: boolean) => void;
  onAction: (action: InlineAction) => void;
  style: ComponentProps<"div">["style"];
}) {
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      code: current.isActive("code"),
      link: current.isActive("link"),
      style: blockStyle(current),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      taskList: current.isActive("taskList"),
    }),
  });

  return (
    <div
      role="toolbar"
      aria-label="Островок редактирования"
      style={style}
      className="absolute z-20 flex items-center gap-0.5 rounded-[12px] border border-border-strong bg-surface p-1 shadow-popover"
    >
      <Menu onOpenChange={onPopupChange}>
        <ToolbarButton
          render={<MenuTrigger />}
          label="Быстрые действия ИИ"
          className="size-8 rounded-lg"
        >
          <QuickActionsIcon className="size-[18px]" />
        </ToolbarButton>
        <QuickActionsMenu
          assistant={assistant}
          onAction={onAction}
          anchor={menuAnchor}
        />
      </Menu>
      <CommentButton
        editor={editor}
        assistantName={assistant.name}
        anchor={menuAnchor}
        onOpenChange={onPopupChange}
      />
      <ToolbarSeparator />
      <Menu onOpenChange={onPopupChange}>
        <ToolbarButton
          render={<MenuTrigger />}
          label="Вставить: таблица, список, код…"
          className="size-8 rounded-lg"
        >
          <PlusIcon />
        </ToolbarButton>
        <InsertMenu editor={editor} anchor={menuAnchor} />
      </Menu>
      <StyleMenu
        editor={editor}
        value={active.style}
        onOpenChange={onPopupChange}
      />
      <ToolbarSeparator />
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
      <ListMenu
        editor={editor}
        pressed={active.bulletList || active.orderedList || active.taskList}
        active={LISTS.find((list) => active[list.name])?.name ?? null}
        onOpenChange={onPopupChange}
      />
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
    </div>
  );
}

function StyleMenu({
  editor,
  value,
  onOpenChange,
}: {
  editor: Editor;
  value: BlockStyle;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Menu onOpenChange={onOpenChange}>
      <ToolbarButton
        render={<MenuTrigger />}
        label="Стиль текста: обычный, заголовки"
        className="w-auto gap-0.5 px-1.5"
      >
        <span aria-hidden className="text-body font-medium tracking-[-0.02em]">
          <span className="text-[11px]">т</span>Т
        </span>
        <ChevronDown className="size-2.5 stroke-[2.6]" />
      </ToolbarButton>
      <MenuContent side="top" aria-label="Стиль текста" className="w-48">
        <MenuRadioGroup
          value={value}
          onValueChange={(next) => {
            const style = BLOCK_STYLES.find((item) => item.value === next);
            if (!style) return;
            const chain = editor.chain().focus();
            if (style.value === "paragraph") chain.setParagraph().run();
            else
              chain
                .setHeading({ level: Number(style.value) as 1 | 2 | 3 })
                .run();
          }}
        >
          {BLOCK_STYLES.map((style) => (
            <MenuRadioItem key={style.value} value={style.value}>
              {style.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}

function ListMenu({
  editor,
  pressed,
  active,
  onOpenChange,
}: {
  editor: Editor;
  pressed: boolean;
  active: (typeof LISTS)[number]["name"] | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Menu onOpenChange={onOpenChange}>
      <ToolbarButton
        render={<MenuTrigger />}
        label="Список: маркированный, нумерованный, чек-лист"
        pressed={pressed}
        className="w-auto gap-0.5 px-1.5"
      >
        <ListIcon />
        <ChevronDown className="size-2.5 stroke-[2.6]" />
      </ToolbarButton>
      <MenuContent side="top" aria-label="Список" className="w-56">
        {LISTS.map((list) => (
          <MenuItem
            key={list.name}
            onClick={() => list.toggle(editor)}
            className={active === list.name ? "bg-chrome" : undefined}
          >
            {list.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

function ToolbarSeparator() {
  return <span aria-hidden className="mx-[3px] h-[18px] w-px bg-hover" />;
}

function PlusIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.5-4.3A7.5 7.5 0 1 1 20 11.5z" />
    </svg>
  );
}

/** Заметка к выделению: поле на абзаце, без запроса к модели. */
function CommentButton({
  editor,
  assistantName,
  anchor,
  onOpenChange,
}: {
  editor: Editor;
  assistantName: string;
  anchor: HTMLElement | null;
  onOpenChange: (open: boolean) => void;
}) {
  const showToast = useDocumentStore((state) => state.showToast);
  const [text, setText] = useState("");
  const [mention, setMention] = useState(true);
  const [open, setOpen] = useState(false);
  const range = useRef<{ from: number; to: number } | null>(null);
  const sendTip = mention
    ? "Отправить агенту · Enter"
    : "Сохранить заметку · Enter";

  function changeOpen(next: boolean) {
    if (next) {
      const { from, to } = editor.state.selection;
      range.current = from === to ? null : { from, to };
    }
    setOpen(next);
    onOpenChange(next);
    if (!next) {
      setText("");
      setMention(true);
    }
  }

  function send() {
    const trimmed = text.trim();
    if (!trimmed && !mention) return;
    const saved = range.current;
    if (saved) editor.commands.addFragmentNote(saved);
    if (!mention) showToast("Заметка добавлена · агенту не отправлена");
    changeOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <ToolbarButton
        render={<PopoverTrigger />}
        label="Комментарий · @агент — задание агенту"
        className="size-8 rounded-lg"
      >
        <CommentIcon />
      </ToolbarButton>
      <PopoverContent
        anchor={anchor}
        side="bottom"
        align="start"
        alignOffset={-4}
        sideOffset={-4}
        className="w-[400px] p-0 text-body leading-[1.45] shadow-popover"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5 px-3.5 pt-3 pb-1">
            {mention && (
              <span className="inline-flex h-6 items-center rounded-md bg-accent-tint px-2 text-body font-medium whitespace-nowrap text-link">
                @{assistantName}
              </span>
            )}
            <label className="min-w-[120px] flex-1">
              <span className="sr-only">Текст комментария</span>
              <input
                autoFocus
                value={text}
                onChange={(event) => {
                  const value = event.target.value;
                  if (!mention && value.startsWith("@")) {
                    setMention(true);
                    setText(value.slice(1));
                    return;
                  }
                  setText(value);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !text && mention) {
                    event.preventDefault();
                    setMention(false);
                  }
                }}
                placeholder={
                  mention
                    ? "Что сделать с фрагментом?"
                    : "Заметка к фрагменту · @ — позвать агента"
                }
                className="h-[26px] w-full bg-transparent p-0 text-body text-foreground outline-none placeholder:text-subtle-foreground"
              />
            </label>
          </div>
          <div className="flex items-center gap-2 pt-1.5 pr-2 pb-2 pl-3.5">
            <span className="flex-1" />
            <Tooltip>
              <TooltipTrigger
                type="submit"
                aria-label={sendTip}
                className={cn(
                  "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-full border-0 p-0 text-background",
                  mention ? "bg-foreground" : "bg-muted-foreground"
                )}
              >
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
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="end">
                {sendTip}
              </TooltipContent>
            </Tooltip>
          </div>
        </form>
      </PopoverContent>
    </Popover>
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
          "inline-flex h-8 min-w-[30px] cursor-pointer items-center justify-center rounded-lg px-1 text-body text-muted-foreground hover:bg-hover hover:text-foreground aria-pressed:bg-active aria-pressed:text-foreground",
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
        <LinkIcon />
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
        label="Ссылка на источник папки"
        disabled={citations.length === 0}
        className="font-sans text-label font-semibold disabled:cursor-not-allowed disabled:opacity-50"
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
