"use client";

import { IconButton } from "@/components/ui/icon-button";
import {
  AgentGlyph,
  PanelChatIcon,
  PanelCheckIcon,
  PanelChevronDown,
  PanelCopyIcon,
  PanelExpandIcon,
  PanelExternalIcon,
  PanelMicIcon,
  PanelPaperclipIcon,
  PanelSendIcon,
  PanelSourcesIcon,
  PanelSwapIcon,
  PanelUndoIcon,
} from "@/features/documents/chat-panel/components/icons";
import {
  editsLabel,
  messageToSend,
  type PanelCite,
  type PanelMessage,
  type PanelPerson,
  type PanelThread,
} from "@/features/documents/chat-panel/model";
import { cn } from "@/lib/utils";

/** Чат папки справа от документа. Закрытые меню шапки не рисуются. */
export function FolderChat({
  thread,
  draft,
  sent,
  citationKey,
  reverted,
  canGoBack,
  backLabel,
  onDraft,
  onSend,
  onBack,
  onToggleCitation,
  onRevert,
}: {
  thread: PanelThread;
  draft: string;
  sent: readonly string[];
  citationKey: string | null;
  reverted: Readonly<Record<string, boolean>>;
  canGoBack: boolean;
  backLabel: string;
  onDraft: (value: string) => void;
  onSend: () => void;
  onBack: () => void;
  onToggleCitation: (key: string) => void;
  onRevert: (editId: string) => void;
}) {
  const people: PanelPerson[] = [
    { name: thread.leadName, glyph: thread.leadGlyph },
    ...thread.participants,
  ];
  return (
    <aside
      aria-label="Чат папки"
      className="flex h-full min-w-0 flex-col border-l border-border bg-background"
    >
      <header className="relative flex h-[var(--rail-w)] shrink-0 items-center gap-0.5 border-b border-hover px-2">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={false}
          aria-label={`Чат «${thread.title}», сменить`}
          className="flex h-[var(--row-h)] min-w-0 items-center gap-2 rounded-md px-2 text-left"
        >
          <PanelChatIcon className="size-[var(--icon-lg)] shrink-0 text-muted-foreground" />
          <span className="truncate text-base font-medium">{thread.title}</span>
          <PanelChevronDown className="size-[var(--icon-sm)] shrink-0 text-subtle-foreground" />
        </button>
        <IconButton
          size="md"
          label={canGoBack ? backLabel : "Предыдущего чата нет"}
          onClick={onBack}
          disabled={!canGoBack}
        >
          <PanelSwapIcon className="size-[var(--icon-md)]" />
        </IconButton>
        <div className="flex-1" />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={false}
          aria-label={`В этом чате: ${people.map((person) => person.name).join(", ")}`}
          className="inline-flex h-8 items-center rounded-md px-1.5 hover:bg-separator"
        >
          {people.map((person, index) => (
            <span
              key={person.name}
              className={cn(
                "relative flex items-center justify-center rounded-sm bg-accent-soft text-accent ring-2 ring-background",
                index === 0
                  ? "z-[3] size-[var(--status)]"
                  : "z-[2] -ml-1 size-5"
              )}
            >
              <AgentGlyph
                name={person.glyph}
                className={index === 0 ? "size-3" : "size-2.5"}
              />
            </span>
          ))}
        </button>
        <IconButton size="md" label="Открыть чат на весь экран">
          <PanelExpandIcon className="size-[var(--icon-md)]" />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
        {thread.messages.length === 0 && sent.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-6 text-center">
            <span className="mb-1 flex size-11 items-center justify-center rounded-[var(--radius-lg)] bg-accent-soft text-accent">
              <AgentGlyph name={thread.leadGlyph} className="size-6" />
            </span>
            <span className="text-base font-semibold">{thread.leadName}</span>
          </div>
        ) : null}
        {thread.messages.map((message) => (
          <MessageView
            key={message.id}
            message={message}
            citationKey={citationKey}
            reverted={reverted}
            onToggleCitation={onToggleCitation}
            onRevert={onRevert}
          />
        ))}
        {sent.map((text) => (
          <p
            key={text}
            className="max-w-[88%] self-end rounded-[var(--radius-lg)] bg-separator px-4 py-3 text-base"
          >
            {text}
          </p>
        ))}
      </div>
      <div className="shrink-0 px-3 pb-3.5">
        <div className="rounded-[var(--radius-lg)] border border-input bg-surface shadow-hairline">
          {thread.working ? (
            <div
              role="status"
              aria-label="Сейчас работают"
              className="border-b border-border"
            >
              <div className="flex items-center gap-2 px-4 pt-3 pb-3">
                <span className="flex size-[var(--icon-lg)] items-center justify-center rounded-sm bg-accent-soft text-caption font-semibold text-accent">
                  {thread.leadName.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1 truncate text-ui-row font-medium">
                  {thread.leadName}
                  <span className="ml-2 text-ui-meta font-normal text-subtle-foreground">
                    Работает
                  </span>
                </span>
                <span
                  role="img"
                  aria-label="Работает"
                  className="inline-flex size-5 items-center justify-center"
                >
                  <span className="size-3.5 rounded-full border-2 border-input border-t-accent" />
                </span>
              </div>
            </div>
          ) : null}
          <label className="block px-4 pt-3">
            <span className="sr-only">Сообщение в чат папки</span>
            <textarea
              rows={2}
              value={draft}
              placeholder="Сообщение в чат папки…"
              onChange={(event) => onDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  if (messageToSend(draft)) onSend();
                }
              }}
              className="w-full resize-none border-0 bg-transparent text-base text-foreground outline-none"
            />
          </label>
          <div className="flex items-center gap-1 px-2 pt-1 pb-2">
            <IconButton size="md" label="Прикрепить документ папки или файл">
              <PanelPaperclipIcon className="size-[var(--icon-lg)]" />
            </IconButton>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={false}
              aria-label="Папка, все источники папки"
              className="inline-flex h-[var(--seg-h)] items-center gap-1.5 rounded-full px-2 text-ui-meta text-muted-foreground hover:bg-hover"
            >
              <PanelSourcesIcon className="size-[var(--icon-md)]" />
              Папка
            </button>
            <div className="flex-1" />
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={false}
              aria-label={`Оркестратор чата: ${thread.leadName}`}
              className="inline-flex h-[var(--seg-h)] max-w-[200px] items-center gap-1 rounded-full pr-2 pl-1 text-ui-meta hover:bg-hover"
            >
              <span className="flex size-[var(--icon-lg)] items-center justify-center rounded-sm bg-accent-soft text-accent">
                <AgentGlyph name={thread.leadGlyph} className="size-3" />
              </span>
              <span className="truncate">{thread.leadName}</span>
              <PanelChevronDown className="size-[var(--icon-sm)] shrink-0 text-subtle-foreground" />
            </button>
            <IconButton size="md" label="Голосовой ввод" aria-pressed={false}>
              <PanelMicIcon className="size-[var(--icon-lg)]" />
            </IconButton>
            <button
              type="button"
              aria-label="Отправить"
              title="Отправить · Enter"
              onClick={onSend}
              className="inline-flex size-[var(--control-sm)] items-center justify-center rounded-full bg-foreground text-background"
            >
              <PanelSendIcon className="size-[var(--icon-md)]" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function MessageView({
  message,
  citationKey,
  reverted,
  onToggleCitation,
  onRevert,
}: {
  message: PanelMessage;
  citationKey: string | null;
  reverted: Readonly<Record<string, boolean>>;
  onToggleCitation: (key: string) => void;
  onRevert: (editId: string) => void;
}) {
  if (message.kind === "user") {
    return (
      <p className="max-w-[88%] self-end rounded-[var(--radius-lg)] bg-separator px-4 py-3 text-base">
        {message.mention ? (
          <span className="font-medium text-accent">@{message.mention}</span>
        ) : null}
        {message.text}
      </p>
    );
  }
  const sources = message.parts.flatMap((part) =>
    part.kind === "cite" ? [part.cite] : []
  );
  return (
    <div
      className={cn(
        "flex flex-col gap-4 text-base",
        message.aside && "border-l-2 border-accent-soft pl-3"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="flex size-5 items-center justify-center rounded-sm bg-accent-soft text-accent">
          <AgentGlyph name={message.glyph} className="size-3" />
        </span>
        <span className="text-ui-row font-semibold">{message.name}</span>
        {message.calledBy ? (
          <span className="text-ui-meta text-subtle-foreground">
            {message.calledBy}
          </span>
        ) : null}
      </div>
      <p>
        {message.parts.map((part, index) =>
          part.kind === "text" ? (
            <span key={`${message.id}-t-${index}`}>{part.text}</span>
          ) : (
            <CiteButton
              key={part.cite.key}
              cite={part.cite}
              open={citationKey === part.cite.key}
              onToggle={onToggleCitation}
            />
          )
        )}
      </p>
      {message.calls && message.calls.length > 0 ? (
        <div className="flex flex-col rounded-[var(--radius-lg)] border border-border bg-surface p-1">
          {message.calls.map((call) => (
            <div
              key={call.name}
              className="flex items-center gap-2 px-2 py-1.5"
            >
              <span className="flex size-[var(--status)] items-center justify-center rounded-sm bg-accent-soft text-accent">
                <AgentGlyph name={call.glyph} className="size-3" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-ui-row font-medium">
                  Позвал: {call.name}
                </span>
                <span className="block truncate text-ui-meta text-subtle-foreground">
                  {call.task}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-ui-meta text-success">
                <PanelCheckIcon className="size-3 text-success" />
                ответил
              </span>
            </div>
          ))}
        </div>
      ) : null}
      {message.edits && message.edits.length > 0 ? (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
          <div className="flex h-[var(--row-h)] items-center gap-2 border-b border-separator px-3 text-ui-row font-medium">
            <PanelFileMark />
            {editsLabel(message.edits.length)}
          </div>
          {message.edits.map((edit) => {
            const undone = Boolean(reverted[edit.id]);
            return (
              <div key={edit.id} className="px-1 py-0.5">
                <div className="flex items-center gap-0.5">
                  <span className="min-w-0 flex-1 truncate px-2 font-mono text-micro">
                    {edit.path}
                  </span>
                  {undone ? (
                    <span className="text-ui-meta text-subtle-foreground">
                      откачено
                    </span>
                  ) : (
                    <span className="text-ui-meta text-success tabular-nums">
                      +{edit.add}
                      {edit.del > 0 ? (
                        <span className="text-danger-icon"> −{edit.del}</span>
                      ) : null}
                    </span>
                  )}
                  <IconButton
                    size="md"
                    label={`Открыть ${edit.path}`}
                    className="size-[var(--seg-h)]"
                  >
                    <PanelExternalIcon className="size-[var(--icon-md)]" />
                  </IconButton>
                  <IconButton
                    size="md"
                    label={
                      undone
                        ? "Вернуть изменения"
                        : "Откатить изменения в файле"
                    }
                    onClick={() => onRevert(edit.id)}
                    className="size-[var(--seg-h)]"
                  >
                    <PanelUndoIcon className="size-[var(--icon-md)]" />
                  </IconButton>
                </div>
                {!undone ? (
                  <div className="mx-1.5 mb-2 rounded-md bg-background py-1.5 font-mono text-micro leading-[1.6]">
                    {edit.lines.map((line) => (
                      <div
                        key={line.text}
                        className="flex gap-1.5 bg-success-soft px-2 text-success"
                      >
                        <span aria-hidden>{line.sign}</span>
                        <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
                          {line.text}
                        </span>
                      </div>
                    ))}
                    {edit.rest ? (
                      <div className="px-2 pt-0.5 font-sans text-subtle-foreground">
                        {edit.rest}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
      {sources.length > 0 ? (
        <div className="flex min-w-0 gap-1.5">
          {sources.map((source) => (
            <span
              key={source.key}
              className="inline-flex h-[var(--seg-h)] min-w-0 items-center gap-1.5 rounded-full border border-active bg-surface px-2.5 text-ui-meta"
            >
              <span className="inline-flex h-5 items-center rounded-sm bg-label-blue-soft px-1 font-mono text-micro text-label-blue">
                [{source.n}]
              </span>
              <span className="truncate">{source.name}</span>
              <span className="shrink-0 text-subtle-foreground">
                {source.where}
              </span>
            </span>
          ))}
        </div>
      ) : null}
      <div className="-mt-1 -ml-1.5 flex">
        <IconButton size="md" label="Копировать" className="size-7">
          <PanelCopyIcon className="size-[var(--icon-md)]" />
        </IconButton>
      </div>
    </div>
  );
}

function CiteButton({
  cite,
  open,
  onToggle,
}: {
  cite: PanelCite;
  open: boolean;
  onToggle: (key: string) => void;
}) {
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-expanded={open}
        aria-label={`Источник ${cite.n}`}
        onClick={() => onToggle(cite.key)}
        className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-label-blue-soft px-1.5 font-mono text-micro font-medium text-label-blue"
      >
        [{cite.n}]
      </button>
      {open ? (
        <span
          role="dialog"
          aria-label={cite.name}
          className="absolute bottom-[calc(100%+6px)] left-0 z-30 w-max max-w-[280px] rounded-[var(--radius-lg)] border border-border-strong bg-surface p-3 text-left shadow-popover"
        >
          <span className="flex items-start gap-2 text-ui-row font-medium">
            <span className="inline-flex h-5 items-center rounded-sm bg-label-blue-soft px-1 font-mono text-micro text-label-blue">
              [{cite.n}]
            </span>
            {cite.name}
          </span>
          <span className="mt-2 block text-ui-row">
            {cite.pre}
            <mark className="bg-highlight text-inherit">{cite.hit}</mark>
            {cite.post}
          </span>
        </span>
      ) : null}
    </span>
  );
}

function PanelFileMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[var(--icon-md)] text-muted-foreground"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--stroke-16)"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z" />
      <path d="M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19" />
    </svg>
  );
}
