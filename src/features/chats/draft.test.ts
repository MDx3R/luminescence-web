import { describe, expect, it } from "vitest";

import { draftChatHref, draftTranscript } from "@/features/chats/draft";

describe("draft chat", () => {
  it("puts the preset into the address", () => {
    expect(draftChatHref("writer")).toBe("/chats/new?preset=writer");
  });

  it("carries the model, folder and text from the home composer", () => {
    const href = draftChatHref("writer", {
      model: "haiku-5.5",
      folderId: "ml-coursework",
      text: "a&b",
    });
    const params = new URL(href, "http://local").searchParams;
    expect(params.get("preset")).toBe("writer");
    expect(params.get("model")).toBe("haiku-5.5");
    expect(params.get("folder")).toBe("ml-coursework");
    expect(params.get("text")).toBe("a&b");
  });

  it("starts empty with the whole library as sources", () => {
    expect(draftTranscript("writer")).toMatchObject({
      presetId: "writer",
      sources: { mode: "library" },
      messages: [],
    });
  });

  it("opens with the trimmed message, a demo reply and the folder sources", () => {
    const sources = {
      mode: "custom" as const,
      scopeIds: ["theory"],
      tags: [],
      sourceIds: [],
    };
    const transcript = draftTranscript("writer", {
      text: "  Привет  ",
      sources,
      model: "haiku-5.5",
    });
    expect(transcript).toMatchObject({
      chatId: "new",
      presetId: "writer",
      sources,
      attachedSourceIds: [],
    });
    expect(transcript.messages[0]).toEqual({
      role: "user",
      id: "opening",
      text: "Привет",
    });
    expect(transcript.messages[1]).toMatchObject({
      role: "assistant",
      id: "opening-reply",
      status: "done",
      modelChoice: "haiku-5.5",
    });
  });
});
