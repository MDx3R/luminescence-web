import { describe, expect, it } from "vitest";

import { answerDuration } from "@/features/chats/answer";
import { mockAssistantReply, mockStreamingReply } from "@/mocks/chats/reply";

describe("mock replies", () => {
  it("answers the trimmed question without calling a model", () => {
    const reply = mockAssistantReply("  Как оформить DOI?  ", {
      id: "opening-reply",
      modelChoice: "auto",
    });
    expect(reply).toMatchObject({
      id: "opening-reply",
      status: "done",
      modelChoice: "auto",
      model: "sonnet-5.5",
    });
    expect(reply.blocks[0]).toMatchObject({
      kind: "paragraph",
      content: [expect.stringContaining("Как оформить DOI?")],
    });
    expect(reply.generation.phases.length).toBeGreaterThan(0);
    expect(answerDuration(reply)).toBe(2300);
  });

  it("keeps a chosen model instead of routing through Auto", () => {
    expect(
      mockAssistantReply("Коротко", { modelChoice: "haiku-5.5" })
    ).toMatchObject({
      modelChoice: "haiku-5.5",
      model: "haiku-5.5",
    });
  });

  it("marks a live reply as still streaming", () => {
    const reply = mockStreamingReply("live");
    expect(reply.status).toBe("streaming");
    expect(reply.steps.some((step) => step.running)).toBe(true);
  });
});
