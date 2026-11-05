import { describe, expect, it } from "vitest";

import {
  appendReply,
  buildThread,
  mockAgentReply,
  reduceNotes,
  type FragmentNoteMeta,
  type NoteAgent,
} from "@/features/documents/editor/fragment-note";
import {
  clearsAgentChip,
  filterAgents,
  mentionAtCaret,
  stripMention,
} from "@/features/documents/editor/note-mention";

const agent: NoteAgent = {
  id: "literature-analyst",
  name: "Аналитик литературы",
  initial: "А",
  tint: "#EEEEFB",
  color: "#5B5BD6",
};

describe("fragment threads", () => {
  const add = {
    type: "add",
    id: "thread-1",
    from: 2,
    to: 8,
    text: "Проверить формулировку",
    fragment: "проверяемые ответы",
    agent: null,
    messageId: "msg-1",
    replyId: "msg-2",
  } satisfies Extract<FragmentNoteMeta, { type: "add" }>;

  it("keeps a note without an agent as a user message only", () => {
    const thread = buildThread(add);
    expect(thread.messages).toEqual([
      { id: "msg-1", author: "user", text: "Проверить формулировку" },
    ]);
  });

  it("adds a mock reply in the same thread when an agent is chosen", () => {
    const thread = buildThread({ ...add, agent });
    expect(thread.messages.map((message) => message.author)).toEqual([
      "user",
      "agent",
    ]);
    expect(thread.messages[1]?.text).toBe(
      mockAgentReply(agent.name, add.fragment, add.text)
    );
    expect(thread.messages[1]?.text).toContain("проверяемые ответы");
  });

  it("continues the thread and does not invent an agent reply", () => {
    const thread = appendReply(buildThread(add), {
      type: "reply",
      id: "thread-1",
      text: "И ссылку",
      fragment: add.fragment,
      agent: null,
      messageId: "msg-3",
      replyId: "msg-4",
    });
    expect(thread.messages).toHaveLength(2);
    expect(thread.messages.every((message) => message.author === "user")).toBe(
      true
    );
  });

  it("drops a thread whose range collapsed and closes it", () => {
    const next = reduceNotes(
      { threads: [buildThread(add)], openId: "thread-1" },
      {
        docChanged: true,
        map: () => 4,
      }
    );
    expect(next.threads).toEqual([]);
    expect(next.openId).toBeNull();
  });
});

describe("note mention", () => {
  it("reads @ at the caret and ignores a finished word", () => {
    expect(mentionAtCaret("смотри @ана", 12)).toEqual({
      start: 7,
      query: "ана",
    });
    expect(mentionAtCaret("@", 1)).toEqual({ start: 0, query: "" });
    expect(mentionAtCaret("смотри @ана лит", 16)).toBeNull();
  });

  it("removes the typed @ when the chip is chosen", () => {
    expect(stripMention("смотри @ан", { start: 7, query: "ан" })).toBe(
      "смотри "
    );
  });

  it("clears the chip with Backspace only on an empty field", () => {
    expect(clearsAgentChip("", 0, true)).toBe(true);
    expect(clearsAgentChip("заметка", 0, true)).toBe(false);
    expect(clearsAgentChip("", 0, false)).toBe(false);
  });

  it("filters agents by the query after @", () => {
    expect(
      filterAgents(
        [{ name: "Аналитик литературы" }, { name: "Нормоконтролёр" }],
        "норм"
      ).map((item) => item.name)
    ).toEqual(["Нормоконтролёр"]);
  });
});
