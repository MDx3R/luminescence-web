"use client";

import type { Editor } from "@tiptap/core";
import { type RefObject, useRef, useState } from "react";

import { Icon } from "@/components/icon";
import { AnchoredPopup } from "@/features/documents/components/anchored-popup";
import { CommentAgentChip } from "@/features/documents/components/comment";
import {
  type FragmentThread,
  type NoteAgent,
} from "@/features/documents/editor/fragment-note";
import {
  clearsAgentChip,
  filterAgents,
  mentionAtCaret,
  stripMention,
} from "@/features/documents/editor/note-mention";
import type { AnchorRange } from "@/features/documents/editor/selection-anchor";
import { cn } from "@/lib/utils";
import { PRESETS } from "@/mocks/presets";

const AGENTS: NoteAgent[] = PRESETS.map((preset) => ({
  id: preset.id,
  name: preset.name,
  initial: preset.initial,
  tint: preset.avatar.tint,
  color: preset.avatar.color,
}));

/**
 * Заметка — тред на фрагменте. Композер пустой: чип агента появляется,
 * только если набрать @, и снимается Backspace или кнопкой.
 */
export function FragmentThreadPopup({
  editor,
  article,
  scrollRef,
  range,
  thread,
  onClose,
}: {
  editor: Editor;
  article: RefObject<HTMLElement | null>;
  scrollRef: RefObject<HTMLElement | null>;
  range: AnchorRange;
  thread: FragmentThread | null;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [caret, setCaret] = useState(0);
  const [agent, setAgent] = useState<NoteAgent | null>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const mention = mentionAtCaret(draft, caret);
  const choices = mention ? filterAgents(AGENTS, mention.query) : [];

  function rememberCaret(element: HTMLTextAreaElement) {
    setCaret(element.selectionStart ?? element.value.length);
  }

  function chooseAgent(next: NoteAgent) {
    if (!mention) return;
    const value = stripMention(draft, mention);
    setDraft(value);
    setCaret(mention.start);
    setAgent(next);
    requestAnimationFrame(() => fieldRef.current?.focus());
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    if (thread) {
      editor.commands.replyFragmentThread({
        id: thread.id,
        text,
        agent,
      });
    } else {
      editor.commands.addFragmentThread({
        from: range.from,
        to: range.to,
        text,
        agent,
      });
    }
    setDraft("");
    setCaret(0);
    setAgent(null);
  }

  return (
    <AnchoredPopup
      editor={editor}
      article={article}
      scrollRef={scrollRef}
      range={thread ?? range}
      label={thread ? "Заметка" : "Новая заметка"}
      onClose={onClose}
      className="rounded-xl border-line-strong text-ui shadow-pop w-[400px] border bg-surface leading-[1.45]"
    >
      {thread && thread.messages.length > 0 && (
        <ol className="border-line flex max-h-64 flex-col gap-2 overflow-y-auto border-b px-3.5 py-3">
          {thread.messages.map((message) => (
            <li key={message.id} className="text-ui text-ink">
              {message.author === "agent" && message.agent && (
                <span className="text-ui-meta text-accent-ink mb-0.5 block font-medium">
                  @{message.agent.name}
                </span>
              )}
              {message.text}
            </li>
          ))}
        </ol>
      )}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <div className="flex flex-wrap items-start gap-1.5 px-3.5 pt-3 pb-1">
          {agent && (
            <span className="inline-flex items-center gap-0.5 rounded-pill bg-accent-tint pr-1">
              <CommentAgentChip name={agent.name} />
              <button
                type="button"
                aria-label={`Убрать ${agent.name}`}
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-accent-ink hover:bg-hover"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setAgent(null)}
              >
                <span aria-hidden>×</span>
              </button>
            </span>
          )}
          <label className="min-w-[140px] flex-1">
            <span className="sr-only">Текст заметки</span>
            <textarea
              ref={fieldRef}
              autoFocus
              rows={1}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                rememberCaret(event.target);
              }}
              onSelect={(event) => rememberCaret(event.currentTarget)}
              onKeyDown={(event) => {
                const caretNow = event.currentTarget.selectionStart ?? 0;
                if (
                  event.key === "Backspace" &&
                  clearsAgentChip(draft, caretNow, agent !== null)
                ) {
                  event.preventDefault();
                  setAgent(null);
                  return;
                }
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder={thread ? "Ответить…" : "Написать заметку…"}
              className="text-ui text-ink placeholder:text-subtle field-sizing-content max-h-28 w-full resize-none bg-transparent py-0.5 outline-none"
            />
          </label>
        </div>
        {mention && (
          <ul
            aria-label="Агенты"
            className="border-line mx-2 mb-1 flex max-h-40 flex-col overflow-y-auto rounded-lg border p-1"
          >
            {choices.length === 0 ? (
              <li className="text-ui-meta text-subtle px-2 py-1.5">
                Такого агента нет
              </li>
            ) : (
              choices.map((choice) => (
                <li key={choice.id}>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-hover"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseAgent(choice)}
                  >
                    <span
                      aria-hidden
                      className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] text-[9px] font-semibold"
                      style={{ background: choice.tint, color: choice.color }}
                    >
                      {choice.initial}
                    </span>
                    {choice.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
        <div className="flex items-center gap-2 pt-1.5 pr-2 pb-2 pl-3.5">
          <span className="text-ui-meta text-subtle flex-1">
            {agent ? `@${agent.name} ответит в заметке` : "@ — позвать агента"}
          </span>
          <button
            type="submit"
            aria-label={agent ? "Отправить агенту" : "Сохранить заметку"}
            disabled={!draft.trim()}
            className={cn(
              "text-bg inline-flex size-[30px] cursor-pointer items-center justify-center rounded-full border-0 p-0 disabled:cursor-not-allowed disabled:opacity-40",
              agent ? "bg-ink" : "bg-muted"
            )}
          >
            <Icon name="send" size="md" />
          </button>
        </div>
      </form>
    </AnchoredPopup>
  );
}
