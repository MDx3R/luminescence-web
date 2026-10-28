import { describe, expect, it } from "vitest";

import { describeGraphChats } from "@/features/graphs/chats";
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
