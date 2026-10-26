import { describe, expect, it } from "vitest";

import type { Folder } from "@/features/folders/model";
import {
  chatStatusTooltip,
  summarizeFolderStatuses,
} from "@/features/folders/status";

const folder: Folder = {
  kind: "folder",
  id: "f",
  name: "Папка",
  entries: [
    { kind: "chat", id: "a", name: "А", status: "unread", minutesAgo: 25 },
    { kind: "chat", id: "b", name: "Б", status: "running", minutesAgo: 1 },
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
          status: "error",
          statusReason: "нет доступа",
          minutesAgo: 6,
        },
      ],
    },
    { kind: "document", id: "doc", name: "Документ" },
  ],
};

describe("summarizeFolderStatuses", () => {
  it("shows the two most recent statuses, including nested folders", () => {
    const { visible, hidden } = summarizeFolderStatuses(folder);
    expect(visible.map((badge) => badge.status)).toEqual(["running", "error"]);
    expect(hidden.map((badge) => badge.status)).toEqual(["unread"]);
  });

  it("names the chat and the reason in the tooltip", () => {
    const { visible } = summarizeFolderStatuses(folder);
    expect(visible[1]?.tooltip).toBe("Ошибка в чате «В»: нет доступа");
  });

  it("returns nothing for a folder without statuses", () => {
    expect(summarizeFolderStatuses({ ...folder, entries: [] })).toEqual({
      visible: [],
      hidden: [],
    });
  });
});

describe("chatStatusTooltip", () => {
  it("is empty for a quiet chat", () => {
    expect(chatStatusTooltip({ kind: "chat", id: "q", name: "Q" })).toBe("");
  });
});
