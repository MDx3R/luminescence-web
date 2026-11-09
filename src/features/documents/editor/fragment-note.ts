import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

import { inlineEditKey } from "@/features/documents/editor/inline-edit";

/** Агент, которого позвали в заметку через @. Чип не обязателен. */
export type NoteAgent = {
  id: string;
  name: string;
  initial: string;
  tint: string;
  color: string;
};

export type NoteMessage = {
  id: string;
  author: "user" | "agent";
  text: string;
  agent?: NoteAgent;
};

/** Короткий тред на фрагменте. Живёт в состоянии редактора этой сессии. */
export type FragmentThread = {
  id: string;
  from: number;
  to: number;
  messages: NoteMessage[];
};

export type FragmentNoteState = {
  threads: FragmentThread[];
  /** Какой тред открыт. null — попап заметки закрыт. */
  openId: string | null;
};

export type FragmentNoteMeta =
  | {
      type: "add";
      id: string;
      from: number;
      to: number;
      text: string;
      fragment: string;
      agent: NoteAgent | null;
      messageId: string;
      replyId: string;
    }
  | {
      type: "reply";
      id: string;
      text: string;
      fragment: string;
      agent: NoteAgent | null;
      messageId: string;
      replyId: string;
    }
  | { type: "open"; id: string | null };

export const fragmentNoteKey = new PluginKey<FragmentNoteState>("fragmentNote");

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fragmentNote: {
      /** Создаёт тред на фрагменте. С агентом сразу кладёт мок-ответ. */
      addFragmentThread: (input: {
        from: number;
        to: number;
        text: string;
        agent: NoteAgent | null;
      }) => ReturnType;
      /** Продолжает тред. Без агента сообщение остаётся только пользовательским. */
      replyFragmentThread: (input: {
        id: string;
        text: string;
        agent: NoteAgent | null;
      }) => ReturnType;
      /** Открывает тред у фрагмента или закрывает попап. */
      openFragmentThread: (id: string | null) => ReturnType;
    };
  }
}

export const EMPTY_NOTES: FragmentNoteState = { threads: [], openId: null };

let noteSeq = 0;

function nextNoteId(prefix: string): string {
  noteSeq += 1;
  return `${prefix}-${noteSeq}`;
}

/** Мок-ответ в тот же тред: без сети и без модели. */
export function mockAgentReply(
  agentName: string,
  fragment: string,
  text: string
): string {
  const quote = fragment.replace(/\s+/g, " ").trim();
  const clipped = quote.length > 96 ? `${quote.slice(0, 96)}…` : quote;
  return `${agentName}: по фрагменту «${clipped}» — ${text}`;
}

export function buildThread(
  meta: Extract<FragmentNoteMeta, { type: "add" }>
): FragmentThread {
  return {
    id: meta.id,
    from: meta.from,
    to: meta.to,
    messages: messagesFor(meta),
  };
}

export function appendReply(
  thread: FragmentThread,
  meta: Extract<FragmentNoteMeta, { type: "reply" }>
): FragmentThread {
  return { ...thread, messages: [...thread.messages, ...messagesFor(meta)] };
}

function messagesFor(
  meta: Pick<
    Extract<FragmentNoteMeta, { type: "add" }>,
    "text" | "fragment" | "agent" | "messageId" | "replyId"
  >
): NoteMessage[] {
  const user: NoteMessage = {
    id: meta.messageId,
    author: "user",
    text: meta.text,
  };
  if (!meta.agent) return [user];
  return [
    user,
    {
      id: meta.replyId,
      author: "agent",
      text: mockAgentReply(meta.agent.name, meta.fragment, meta.text),
      agent: meta.agent,
    },
  ];
}

function mapThreads(
  threads: readonly FragmentThread[],
  map: (pos: number, assoc: number) => number
): FragmentThread[] {
  return threads.flatMap((thread) => {
    const from = map(thread.from, 1);
    const to = map(thread.to, -1);
    return from < to ? [{ ...thread, from, to }] : [];
  });
}

function keptOpen(
  threads: readonly FragmentThread[],
  openId: string | null
): string | null {
  return openId && threads.some((thread) => thread.id === openId)
    ? openId
    : null;
}

/**
 * Тред, в который попал клик. Края диапазона входят в него, поэтому
 * открывается и фрагмент из одного символа. Из нескольких попаданий
 * берётся самый короткий тред, чужой тред к нему не присоединяется.
 */
export function threadAtPosition<T extends { from: number; to: number }>(
  threads: readonly T[],
  pos: number
): T | undefined {
  let found: T | undefined;
  for (const thread of threads) {
    if (pos < thread.from || pos > thread.to) continue;
    if (!found || thread.to - thread.from < found.to - found.from) {
      found = thread;
    }
  }
  return found;
}

/** Следующее состояние заметок: карта документа, новый тред или ответ. */
export function reduceNotes(
  state: FragmentNoteState,
  change: {
    meta?: FragmentNoteMeta;
    docChanged: boolean;
    map?: (pos: number, assoc: number) => number;
  }
): FragmentNoteState {
  let threads = state.threads;
  if (change.docChanged && change.map)
    threads = mapThreads(threads, change.map);
  const meta = change.meta;
  if (!meta) return { threads, openId: keptOpen(threads, state.openId) };
  if (meta.type === "open") {
    return { threads, openId: keptOpen(threads, meta.id) };
  }
  if (meta.type === "add") {
    if (meta.from >= meta.to || !meta.text.trim()) {
      return { threads, openId: keptOpen(threads, state.openId) };
    }
    const thread = buildThread(meta);
    return { threads: [...threads, thread], openId: thread.id };
  }
  return {
    threads: threads.map((thread) =>
      thread.id === meta.id && meta.text.trim()
        ? appendReply(thread, meta)
        : thread
    ),
    openId: keptOpen(threads, state.openId),
  };
}

/**
 * Заметки к выделению. Быстрое действие ИИ сюда не пишет: тред
 * появляется только из композера заметки.
 */
export const FragmentNoteMark = Extension.create({
  name: "fragmentNote",

  addCommands() {
    return {
      addFragmentThread:
        (input) =>
        ({ state, tr, dispatch }) => {
          const from = Math.min(input.from, input.to);
          const to = Math.max(input.from, input.to);
          const text = input.text.trim();
          if (from >= to || !text || to > state.doc.content.size) return false;
          dispatch?.(
            tr
              .setMeta(fragmentNoteKey, {
                type: "add",
                id: nextNoteId("thread"),
                from,
                to,
                text,
                fragment: state.doc.textBetween(from, to, " "),
                agent: input.agent,
                messageId: nextNoteId("msg"),
                replyId: nextNoteId("msg"),
              } satisfies FragmentNoteMeta)
              .setMeta("addToHistory", false)
          );
          return true;
        },
      replyFragmentThread:
        (input) =>
        ({ state, tr, dispatch }) => {
          const text = input.text.trim();
          const notes = fragmentNoteKey.getState(state) ?? EMPTY_NOTES;
          const thread = notes.threads.find((item) => item.id === input.id);
          if (!thread || !text) return false;
          dispatch?.(
            tr
              .setMeta(fragmentNoteKey, {
                type: "reply",
                id: thread.id,
                text,
                fragment: state.doc.textBetween(thread.from, thread.to, " "),
                agent: input.agent,
                messageId: nextNoteId("msg"),
                replyId: nextNoteId("msg"),
              } satisfies FragmentNoteMeta)
              .setMeta("addToHistory", false)
          );
          return true;
        },
      openFragmentThread:
        (id) =>
        ({ tr, dispatch }) => {
          // Открытая заметка сменяет инлайн-редактор: поле над фрагментом закрывается.
          if (id) tr.setMeta(inlineEditKey, { type: "close" });
          dispatch?.(
            tr
              .setMeta(fragmentNoteKey, {
                type: "open",
                id,
              } satisfies FragmentNoteMeta)
              .setMeta("addToHistory", false)
          );
          return true;
        },
    };
  },

  addProseMirrorPlugins() {
    return [
      new Plugin<FragmentNoteState>({
        key: fragmentNoteKey,
        state: {
          init: () => EMPTY_NOTES,
          apply: (tr, value) => {
            const meta = tr.getMeta(fragmentNoteKey) as
              FragmentNoteMeta | undefined;
            if (!meta && !tr.docChanged) return value;
            return reduceNotes(value, {
              meta,
              docChanged: tr.docChanged,
              map: (pos, assoc) => tr.mapping.map(pos, assoc),
            });
          },
        },
        props: {
          handleClick(view, pos, event) {
            const target = event.target;
            if (target instanceof Element && target.closest(".agent-change")) {
              return false;
            }
            const notes = fragmentNoteKey.getState(view.state) ?? EMPTY_NOTES;
            const thread = threadAtPosition(notes.threads, pos);
            if (!thread) return false;
            view.dispatch(
              view.state.tr
                .setMeta(fragmentNoteKey, {
                  type: "open",
                  id: thread.id,
                } satisfies FragmentNoteMeta)
                .setMeta(inlineEditKey, { type: "close" })
                .setMeta("addToHistory", false)
            );
            return false;
          },
        },
      }),
    ];
  },
});
