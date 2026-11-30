"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Participants } from "@/components/ui/participants";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { FolderChatPanel } from "@/features/documents/chat-panel/components/folder-chat-panel";
import {
  editsLabel,
  glyphIcon,
  messageToSend,
  type PanelCite,
  type PanelEdit,
  type PanelMessage,
  type PanelPerson,
  type PanelThread,
} from "@/features/documents/chat-panel/model";
import {
  activeChangeId,
  chapterCardWait,
  filesWaitLabel,
  notesCardWait,
  waitingFiles,
} from "@/features/documents/chat-panel/review";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";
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
  if (thread.title === "__panel-demo__") {
    return (
      <FolderChatPanel
        title={thread.title}
        leadInitial={thread.leadName.slice(0, 1)}
        draft={draft}
        onDraftChange={onDraft}
        onBack={onBack}
        onSend={onSend}
      >
        {null}
      </FolderChatPanel>
    );
  }

  return (
    <aside
      aria-label="Чат папки"
      className="flex h-full min-w-0 flex-col border-l border-line bg-bg"
    >
      <header className="relative flex h-[var(--rail-w)] shrink-0 items-center gap-0.5 border-b border-hover px-2">
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={false}
          aria-label={`Чат «${thread.title}», сменить`}
          className="flex h-[var(--row-h)] min-w-0 items-center gap-2 rounded-md px-2 text-left"
        >
          <Icon name="chat" size="lg" className="shrink-0 text-muted" />
          <span className="text-ui truncate font-medium">{thread.title}</span>
          <Icon
            name="chevron-down"
            size="sm"
            className="shrink-0 text-subtle"
          />
        </button>
        <IconButton
          size="md"
          label={canGoBack ? backLabel : "Предыдущего чата нет"}
          onClick={onBack}
          disabled={!canGoBack}
        >
          <Icon name="arrow-right-left" size="md" />
        </IconButton>
        <div className="flex-1" />
        <Popover>
          <PopoverTrigger
            render={
              <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`В этом чате: ${people.map((person) => person.name).join(", ")}`}
                className="inline-flex h-8 items-center rounded-md px-1.5 hover:bg-fill"
              />
            }
          >
            {people.map((person, index) => (
              <span
                key={person.name}
                className={cn(
                  "relative flex items-center justify-center rounded-sm bg-accent-tint text-accent ring-2 ring-bg",
                  index === 0
                    ? "z-[3] size-[var(--status)]"
                    : "z-[2] -ml-1 size-5"
                )}
              >
                <Icon name={glyphIcon[person.glyph]} size="sm" />
              </span>
            ))}
          </PopoverTrigger>
          <PopoverContent
            side="bottom"
            align="end"
            className="border-0 bg-transparent p-0 shadow-none"
          >
            <Participants
              orchestrator={{
                id: "lead",
                letter: thread.leadName.slice(0, 1),
                name: thread.leadName,
                subtitle: "Оркестратор чата",
                color: "var(--accent-ink)",
                tint: "var(--accent-tint)",
              }}
              members={thread.participants.map((person) => ({
                id: person.name,
                letter: person.name.slice(0, 1),
                name: person.name,
                color: "var(--accent-ink)",
                tint: "var(--accent-tint)",
              }))}
            />
          </PopoverContent>
        </Popover>
        <IconButton size="md" label="Открыть чат на весь экран">
          <Icon name="maximize-2" size="md" />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
        {thread.messages.length === 0 && sent.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-6 text-center">
            <span className="mb-1 flex size-11 items-center justify-center rounded-[var(--radius-lg)] bg-accent-tint text-accent">
              <Icon name={glyphIcon[thread.leadGlyph]} size="lg" />
            </span>
            <span className="text-ui font-semibold">{thread.leadName}</span>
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
            className="text-ui max-w-[88%] self-end rounded-[var(--radius-lg)] bg-fill px-4 py-3"
          >
            {text}
          </p>
        ))}
      </div>
      <div className="shrink-0 px-3 pb-3.5">
        <div className="rounded-[var(--radius-lg)] border border-line-control bg-surface shadow-hairline">
          <WaitingFiles />
          {thread.working ? (
            <div
              role="status"
              aria-label="Сейчас работают"
              className="border-b border-line"
            >
              <div className="flex items-center gap-2 px-4 pt-3 pb-3">
                <span className="text-ui-meta flex size-[var(--icon-lg)] items-center justify-center rounded-sm bg-accent-tint font-semibold text-accent">
                  {thread.leadName.slice(0, 1)}
                </span>
                <span className="min-w-0 flex-1 truncate text-ui-row font-medium">
                  {thread.leadName}
                  <span className="ml-2 text-ui-meta font-normal text-subtle">
                    Работает
                  </span>
                </span>
                <span
                  role="img"
                  aria-label="Работает"
                  className="inline-flex size-5 items-center justify-center"
                >
                  <span className="size-3.5 rounded-full border-2 border-line-control border-t-accent" />
                </span>
              </div>
            </div>
          ) : null}
          <label className="block px-4 pt-3">
            <span className="sr-only">Сообщение в чат папки</span>
            <textarea
              rows={2}
              value={draft}
              placeholder="Сообщение · @ — позвать агента"
              onChange={(event) => onDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  if (messageToSend(draft)) onSend();
                }
              }}
              className="text-ui w-full resize-none border-0 bg-transparent text-ink outline-none"
            />
          </label>
          <div className="flex items-center gap-0.5 px-2 pt-0.5 pb-2">
            <IconButton size="md" label="Прикрепить документ папки или файл">
              <Icon name="paperclip" size="lg" />
            </IconButton>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={false}
              aria-label="Папка, все источники папки"
              className="inline-flex h-[var(--seg-h)] shrink-0 items-center gap-1.5 rounded-full px-2 text-ui-meta text-muted hover:bg-hover"
            >
              <Icon name="sources" size="md" />
              Папка
            </button>
            <div className="flex-1" />
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={false}
              aria-label={`Оркестратор чата: ${thread.leadName}`}
              className="inline-flex h-[var(--seg-h)] max-w-[200px] min-w-0 items-center gap-1.5 rounded-full pr-2 pl-[5px] text-ui-meta hover:bg-hover"
            >
              <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-accent-tint text-accent">
                <Icon name={glyphIcon[thread.leadGlyph]} size="sm" />
              </span>
              <span className="truncate">{thread.leadName}</span>
              <Icon
                name="chevron-down"
                size="sm"
                className="shrink-0 text-subtle"
              />
            </button>
            <IconButton size="md" label="Голосовой ввод" aria-pressed={false}>
              <Icon name="mic" size="lg" />
            </IconButton>
            <button
              type="button"
              aria-label="Отправить"
              title="Отправить · Enter"
              onClick={onSend}
              className="inline-flex size-[var(--control-sm)] shrink-0 items-center justify-center rounded-full bg-ink text-on-ink"
            >
              <Icon name="send" size="md" />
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
  const board = useChatPanelStore((state) => state.review);
  const waitOf = (edit: PanelEdit) =>
    edit.id === "e1"
      ? chapterCardWait(board)
      : edit.id === "e2"
        ? notesCardWait(board)
        : null;
  if (message.kind === "user") {
    return (
      <p className="text-ui max-w-[88%] self-end rounded-[var(--radius-lg)] bg-fill px-4 py-3">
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
        "text-ui flex flex-col gap-4",
        message.aside && "border-accent-tint border-l-2 pl-3"
      )}
    >
      <div className="flex items-center gap-2">
        <span className="flex size-5 items-center justify-center rounded-sm bg-accent-tint text-accent">
          <Icon name={glyphIcon[message.glyph]} size="sm" />
        </span>
        <span className="text-ui-row font-semibold">{message.name}</span>
        {message.calledBy ? (
          <span className="text-ui-meta text-subtle">{message.calledBy}</span>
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
        <div className="flex flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-1">
          {message.calls.map((call) => (
            <div
              key={call.name}
              className="flex items-center gap-2 px-2 py-1.5"
            >
              <span className="flex size-[var(--status)] items-center justify-center rounded-sm bg-accent-tint text-accent">
                <Icon name={glyphIcon[call.glyph]} size="sm" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-ui-row font-medium">
                  Позвал: {call.name}
                </span>
                <span className="block truncate text-ui-meta text-subtle">
                  {call.task}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-ui-meta text-success">
                <Icon name="check" size="sm" className="text-success" />
                ответил
              </span>
            </div>
          ))}
        </div>
      ) : null}
      {message.edits && message.edits.length > 0 ? (
        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
          <div className="flex h-[var(--row-h)] items-center gap-2 border-b border-fill px-3 text-ui-row font-medium">
            <PanelFileMark />
            {editsLabel(message.edits.length)}
          </div>
          {message.edits.map((edit) => {
            const undone = Boolean(reverted[edit.id]);
            const waiting = waitOf(edit);
            return (
              <div key={edit.id} className="px-1 py-0.5">
                <div className="flex items-center gap-0.5">
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 px-1.5 py-[5px]">
                    <Icon
                      name="chevron-right"
                      size="sm"
                      className="shrink-0 text-muted"
                    />
                    <span className="min-w-0 flex-1 truncate font-mono text-mono-sm">
                      {edit.path}
                    </span>
                  </span>
                  {undone ? (
                    <span className="text-ui-meta text-subtle">откачено</span>
                  ) : waiting ? (
                    <span className="inline-flex items-center gap-1.5 text-ui-meta text-subtle">
                      <span className="size-1.5 rounded-full bg-wait" />
                      {waiting}
                    </span>
                  ) : (
                    <span className="text-ui-meta text-success tabular-nums">
                      +{edit.add}
                      {edit.del > 0 ? (
                        <span className="text-danger"> −{edit.del}</span>
                      ) : null}
                    </span>
                  )}
                  <IconButton
                    size="md"
                    label={`Открыть ${edit.path}`}
                    className="size-[var(--seg-h)]"
                  >
                    <Icon name="arrow-up-right" size="md" />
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
                    <Icon name="undo-2" size="md" />
                  </IconButton>
                </div>
                {!undone && !waiting ? (
                  <div className="text-ui-xs mx-1.5 mb-2 rounded-md bg-bg py-1.5 font-mono leading-[1.6]">
                    {edit.lines.map((line) => (
                      <div
                        key={line.text}
                        className={
                          line.sign === "+"
                            ? "flex gap-1.5 bg-success-tint px-2 text-diff-add"
                            : "flex gap-1.5 bg-diff-del-tint px-2 text-diff-del"
                        }
                      >
                        <span aria-hidden>{line.sign}</span>
                        <span className="min-w-0 flex-1 break-words whitespace-pre-wrap">
                          {line.text}
                        </span>
                      </div>
                    ))}
                    {edit.rest ? (
                      <div className="px-2 pt-0.5 font-sans text-subtle">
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
              className="border-selected inline-flex h-[var(--seg-h)] min-w-0 items-center gap-1.5 rounded-full border bg-surface px-2.5 text-ui-meta"
            >
              <span className="inline-flex h-5 items-center rounded-sm bg-cite-tint px-1 font-mono text-mono-sm text-cite">
                [{source.n}]
              </span>
              <span className="truncate">{source.name}</span>
              <span className="shrink-0 text-subtle">{source.where}</span>
            </span>
          ))}
        </div>
      ) : null}
      <div className="-mt-1 -ml-1.5 flex">
        <IconButton size="md" label="Копировать" className="size-7">
          <Icon name="copy" size="md" />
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
        className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-cite-tint px-1.5 font-mono text-mono-sm font-medium text-cite"
      >
        [{cite.n}]
      </button>
      {open ? (
        <span
          role="dialog"
          aria-label={cite.name}
          className="absolute bottom-[calc(100%+var(--space-1-5))] left-0 z-30 w-max max-w-[280px] rounded-[var(--radius-lg)] border border-line-strong bg-surface p-3 text-left shadow-pop"
        >
          <span className="flex items-start gap-2 text-ui-row font-medium">
            <span className="inline-flex h-5 items-center rounded-sm bg-cite-tint px-1 font-mono text-mono-sm text-cite">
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
  return <Icon name="document" size="md" className="text-muted" />;
}

function WaitingFiles() {
  const board = useChatPanelStore((state) => state.review);
  const open = useChatPanelStore((state) => state.filesOpen);
  const toggle = useChatPanelStore((state) => state.toggleWaitingFiles);
  const accept = useChatPanelStore((state) => state.acceptWaitingFiles);
  const reject = useChatPanelStore((state) => state.rejectWaitingFiles);
  const focus = useChatPanelStore((state) => state.focusReview);
  const openNotes = useChatPanelStore((state) => state.openNotesReview);
  const files = waitingFiles(board);
  if (files.length === 0) return null;
  return (
    <div className="border-b border-fill">
      <div className="flex h-[var(--row-h)] items-center gap-1 px-1.5">
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className="flex h-[var(--row-h)] min-w-0 flex-1 items-center gap-1.5 rounded-md px-1.5 text-left text-ui-row"
        >
          <Icon
            name="chevron-right"
            size="sm"
            className={cn("shrink-0 text-muted", open && "rotate-90")}
          />
          <span className="size-1.5 shrink-0 rounded-full bg-wait" />
          <span className="truncate">{filesWaitLabel(board)}</span>
        </button>
        <button
          type="button"
          onClick={reject}
          className="h-[var(--seg-h)] cursor-pointer rounded-full px-2 text-ui-meta hover:bg-hover"
        >
          Отклонить все
        </button>
        <button
          type="button"
          onClick={accept}
          className="h-[var(--seg-h)] cursor-pointer rounded-full bg-ink px-2.5 text-ui-meta font-medium text-on-ink"
        >
          Принять все
        </button>
      </div>
      {open ? (
        <div className="px-1.5 pb-1.5">
          {files.map((file) => (
            <button
              key={file.path}
              type="button"
              onClick={() => {
                if (file.notes) {
                  openNotes();
                  return;
                }
                const id = activeChangeId(board);
                if (id) focus(id);
              }}
              className="flex h-[var(--seg-h)] w-full items-center gap-2 rounded-md px-2 text-left text-ui-meta"
            >
              <Icon name="document" size="md" className="text-muted" />
              <span className="min-w-0 flex-1 truncate">{file.path}</span>
              <span className="text-subtle">{file.meta}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
