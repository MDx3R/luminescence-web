import { describe, expect, it } from "vitest";

import { getNow } from "@/shared/lib/clock";

import { generateMockReply } from "./llm-mock";

describe("llm-mock engine", () => {
  it("generates deterministic reply with trace, citations, and generationInfo using getNow", async () => {
    const reply = await generateMockReply({
      replyId: "r-1",
      prompt: "Как оформить препринт с arXiv по ГОСТ?",
    });

    expect(reply.id).toBe("r-1");
    expect(reply.createdAt).toBe(getNow());
    expect(reply.status).toBe("ready");
    expect(reply.trace?.steps.length).toBeGreaterThanOrEqual(3);
    expect(reply.citations?.length).toBeGreaterThanOrEqual(2);
    expect(reply.generationInfo?.kpis).toHaveLength(4);
    expect(reply.followUps?.length).toBeGreaterThan(0);
  });

  it("responds contextually to #document and #source mentions", async () => {
    const reply = await generateMockReply({
      replyId: "r-mentions",
      prompt: "Сверь выводы в документах",
      mentions: [
        {
          kind: "document",
          documentId: "chapter-1",
          label: "#Глава 1. Обзор литературы",
        },
        {
          kind: "source",
          sourceId: "experiments-csv",
          label: "#experiments.csv",
        },
      ],
    });

    expect(reply.citations?.map((c) => c.sourceId)).toEqual([
      "chapter-1",
      "experiments-csv",
    ]);
  });

  it("creates handoff and delegatedReply when @agent is mentioned", async () => {
    const reply = await generateMockReply({
      replyId: "r-agent",
      prompt: "Проверь библиографию",
      mentions: [
        {
          kind: "agent",
          agentId: "norm-controller",
          label: "@Нормоконтролёр",
        },
      ],
    });

    expect(reply.handoffs).toHaveLength(1);
    expect(reply.handoffs?.[0]?.agentId).toBe("norm-controller");
    expect(reply.delegatedReply?.head.name).toBe("Нормоконтролёр");
  });

  it("incorporates Ask answers and skipped items", async () => {
    const reply = await generateMockReply({
      replyId: "r-ask",
      prompt: "",
      answers: [
        {
          questionId: "q-1",
          question: "За какой период брать публикации?",
          answer: "Последние 3 года",
        },
        {
          questionId: "q-2",
          question: "Где искать публикации?",
          answer: "Пропущено · решит агент",
          skipped: true,
        },
      ],
    });

    const firstText =
      reply.blocks[0]?.type === "paragraph" &&
      reply.blocks[0].inlines[0]?.type === "text"
        ? reply.blocks[0].inlines[0].text
        : "";
    expect(firstText).toContain("Последние 3 года");
    expect(firstText).toContain("Пропущенные пункты (1)");
  });

  it("handles Confirm approval and denial decisions", async () => {
    const allowed = await generateMockReply({
      replyId: "r-allow",
      prompt: "",
      permissionDecision: {
        permissionId: "web",
        decision: "once",
      },
    });
    expect(allowed.decisionLines?.[0]?.text).toBe(
      "Поиск в интернете · разрешено один раз"
    );
    expect(allowed.decisionLines?.[0]?.rejected).toBeUndefined();

    const denied = await generateMockReply({
      replyId: "r-deny",
      prompt: "",
      permissionDecision: {
        permissionId: "delete",
        decision: "deny",
        note: "Оставь черновик",
      },
    });
    expect(denied.decisionLines?.[0]?.text).toBe(
      "Удаление документов · отклонено"
    );
    expect(denied.decisionLines?.[0]?.rejected).toBe(true);
  });

  it("emits fileEdits referencing documentId on edit intent", async () => {
    const reply = await generateMockReply({
      replyId: "r-edit",
      prompt: "Исправь формулировку про RAG в Главе 1",
      targetDocumentId: "chapter-1",
      targetDocumentTitle: "Глава 1. Обзор литературы.md",
    });

    expect(reply.fileEdits?.variant).toBe("inline");
    if (reply.fileEdits?.variant === "inline") {
      expect(reply.fileEdits.documentId).toBe("chapter-1");
      expect(reply.fileEdits.lines).toHaveLength(2);
    }
  });
});
