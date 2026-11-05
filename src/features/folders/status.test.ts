import { describe, expect, it } from "vitest";

import type { Folder } from "@/features/folders/model";
import {
  summarizeFolderStatuses,
  toStatusBadge,
} from "@/features/folders/status";

const folder: Folder = {
  kind: "folder",
  id: "f",
  name: "Папка",
  entries: [
    {
      kind: "chat",
      id: "a",
      name: "А",
      status: "unread",
      lastActivityAt: "2026-10-25T13:45:00+03:00",
    },
    {
      kind: "chat",
      id: "b",
      name: "Б",
      status: "running",
      lastActivityAt: "2026-10-25T14:09:00+03:00",
    },
    { kind: "chat", id: "quiet", name: "Тихий" },
    {
      kind: "folder",
      id: "sub",
      name: "Вложенная",
      entries: [
        {
          kind: "chat",
          id: "c",
          name: "В",
          status: "unread",
          statusReason: "новый фрагмент",
          lastActivityAt: "2026-10-25T14:04:00+03:00",
        },
      ],
    },
    { kind: "document", id: "doc", name: "Документ" },
  ],
};

describe("summarizeFolderStatuses", () => {
  it("shows the two most recent statuses, including nested folders", () => {
    const { visible, hidden } = summarizeFolderStatuses(folder);
    expect(visible.map((badge) => badge.status)).toEqual(["running", "unread"]);
    expect(hidden.map((badge) => badge.status)).toEqual(["unread"]);
  });

  it("names the chat and the reason in the tooltip", () => {
    const { visible } = summarizeFolderStatuses(folder);
    expect(visible[1]?.tooltip).toBe("Новый ответ в чате «В»: новый фрагмент");
  });

  it("returns nothing for a folder without statuses", () => {
    expect(summarizeFolderStatuses({ ...folder, entries: [] })).toEqual({
      visible: [],
      hidden: [],
    });
  });
});

describe("toStatusBadge", () => {
  it("gives a quiet chat no badge", () => {
    expect(toStatusBadge({ kind: "chat", id: "q", name: "Q" })).toBeNull();
  });

  it("names only the status and the reason in the chat row", () => {
    expect(
      toStatusBadge({
        kind: "chat",
        id: "p",
        name: "Идеи",
        status: "running",
        statusReason: "ассистент отвечает",
      })?.tooltip
    ).toBe("Работает: ассистент отвечает");
  });
});
