import { describe, expect, it } from "vitest";

import {
  describeGraphChats,
  EMPTY_CHAT_FILTER,
  filterGraphChats,
  type GraphChatRow,
  NO_FOLDER,
} from "@/features/graphs/chats";
import type { GraphChat } from "@/features/graphs/model";
import { FOLDER_TREE } from "@/mocks/folders";

function chat(chatId: string, outcome = "Граф пройден"): GraphChat {
  return {
    chatId,
    graphId: "g",
    version: 2,
    progress: 40,
    tokens: 390_000,
    costRub: 32,
    outcome,
  };
}

describe("describeGraphChats", () => {
  it("takes the status reason from the folder tree", () => {
    const [row] = describeGraphChats(
      [chat("it-graduates-market")],
      FOLDER_TREE
    );
    expect(row).toMatchObject({
      status: "error",
      summary: "Исследователь не смог подключиться к «Росстат»",
      needsYou: true,
    });
    expect(row?.meta).toMatch(/· v2 · \d\d\.\d\d · 390k · 32 ₽$/);
  });

  it("capitalizes the reason and keeps paused chats out of «needs you»", () => {
    const [row] = describeGraphChats(
      [chat("logistics-digital-twins")],
      FOLDER_TREE
    );
    expect(row).toMatchObject({
      summary: "Пауза на шаге «Писатель»",
      needsYou: false,
    });
  });

  it("skips chats missing from the tree", () => {
    expect(describeGraphChats([chat("deleted")], FOLDER_TREE)).toEqual([]);
  });
});

function row(chatId: string, patch: Partial<GraphChatRow> = {}): GraphChatRow {
  return {
    chatId,
    name: chatId,
    status: null,
    summary: "",
    progress: 100,
    meta: "",
    needsYou: false,
    version: 2,
    folder: { id: "ml", name: "ML-курсовая" },
    lastActivityAt: "2026-10-24T10:00:00+03:00",
    ...patch,
  };
}

describe("filterGraphChats", () => {
  const now = "2026-10-25T14:10:00+03:00";
  const rows = [
    row("recent"),
    row("old", { version: 1, lastActivityAt: "2026-09-01T10:00:00+03:00" }),
    row("loose", { folder: null }),
  ];
  const ids = (filtered: GraphChatRow[]) => filtered.map((r) => r.chatId);

  it("keeps every chat without a filter", () => {
    expect(ids(filterGraphChats(rows, EMPTY_CHAT_FILTER, now))).toEqual([
      "recent",
      "old",
      "loose",
    ]);
  });

  it("filters by version, folder and period", () => {
    const filter = (patch: Partial<typeof EMPTY_CHAT_FILTER>) =>
      ids(filterGraphChats(rows, { ...EMPTY_CHAT_FILTER, ...patch }, now));
    expect(filter({ version: 1 })).toEqual(["old"]);
    expect(filter({ folder: NO_FOLDER })).toEqual(["loose"]);
    expect(filter({ folder: "ml" })).toEqual(["recent", "old"]);
    expect(filter({ period: "week" })).toEqual(["recent", "loose"]);
  });
});
