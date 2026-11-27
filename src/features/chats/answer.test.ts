import { describe, expect, it } from "vitest";

import {
  answerDuration,
  answerMetrics,
  answerPlainText,
  citedHits,
  describeSteps,
  generationSummary,
  liveStepLabel,
  reasoningMarks,
  stepKinds,
  stepTitle,
} from "@/features/chats/answer";
import type { AssistantMessage } from "@/features/chats/model";
import { CHAT_TRANSCRIPTS } from "@/mocks/chats";
import { BIBLIOGRAPHY_CHAT } from "@/mocks/chats/bibliography";

function assistantMessages(): AssistantMessage[] {
  return CHAT_TRANSCRIPTS.flatMap((transcript) =>
    transcript.messages.filter(
      (message): message is AssistantMessage => message.role === "assistant"
    )
  );
}

const answers = BIBLIOGRAPHY_CHAT.messages.filter(
  (message): message is AssistantMessage => message.role === "assistant"
);
const done = answers[0];
const streaming = answers.find((message) => message.status === "streaming");
if (!done || !streaming) throw new Error("demo chat needs two answers");

describe("answer summary", () => {
  it("sums step durations", () => {
    expect(answerDuration(done)).toBe(14000);
    expect(answerDuration(streaming)).toBe(3900);
  });

  it("describes the reasoning row the way the chat draws it", () => {
    expect(describeSteps(done)).toBe("7 шагов · 14,0 с");
    expect(describeSteps(streaming)).toBe("4 шага");
    expect(liveStepLabel(streaming)).toBe("Пишу ответ…");
    expect(liveStepLabel(done)).toBeNull();
  });

  it("names steps in human language and keeps tool ids for the tip", () => {
    expect(done.steps.map(stepTitle)).toEqual([
      "Выбор модели · Claude Sonnet 5.5",
      "Рассуждение",
      "Поиск по источникам",
      "Поиск в интернете",
      "Чтение страницы",
      "Рассуждение",
      "Ответ",
    ]);
    expect(reasoningMarks(done)).toEqual([
      "reasoning",
      "sources",
      "web",
      "page",
      "answer",
    ]);
  });

  it("lists step kinds once, in order", () => {
    expect(stepKinds(done)).toEqual([
      "route",
      "reasoning",
      "sources",
      "web",
      "answer",
    ]);
  });

  it("keeps only cited hits, ordered by number", () => {
    expect(citedHits(done).map((hit) => hit.citation)).toEqual([1, 2, 3, 4, 5]);
  });

  it("derives metrics from the generation breakdown", () => {
    expect(answerMetrics(done)).toEqual([
      { label: "Модель", value: "Auto → Sonnet 5.5" },
      { label: "Время", value: "14,0 с" },
      { label: "Токены", value: "18,4 тыс. → 1,7 тыс." },
      { label: "Стоимость", value: "2,1 ₽" },
    ]);
    expect(answerMetrics(streaming).map((metric) => metric.value)).toEqual([
      "Auto → Sonnet 5.5",
      "3,9 с · идёт",
      "19,1 тыс. → …",
      "—",
    ]);
  });

  it("summarizes the generation", () => {
    if (done.status !== "done") throw new Error("first answer is finished");
    expect(generationSummary(done)).toEqual({
      headline: "Auto → Claude Sonnet 5.5 · 2 итерации модели",
      kpis: [
        { label: "Токены", value: "20,1 тыс.", note: "вход 18,4 · выход 1,7" },
        { label: "Инструменты", value: "3 вызова", note: "0 ошибок" },
        { label: "Источники", value: "5 из 6", note: "процитировано" },
        {
          label: "Стоимость",
          value: "2,1 ₽",
          note: "кэш сэкономил 0,3 ₽",
        },
      ],
    });
  });

  it("flattens the answer for copying", () => {
    expect(answerPlainText(streaming)).toContain("NeurIPS 2020 [1], поэтому");
    expect(answerPlainText(done)).toContain(
      "п. 5.6 — вид содержания и средство доступа: «Текст : электронный»"
    );
  });

  it("quotes the GOST clause between the paragraphs", () => {
    expect(done.blocks.map((block) => block.kind)).toEqual([
      "paragraph",
      "quote",
      "code",
      "paragraph",
    ]);
  });
});

describe("demo answers", () => {
  it("cite only sources they found", () => {
    for (const message of assistantMessages()) {
      const cited = new Set(citedHits(message).map((hit) => hit.citation));
      for (const block of message.blocks) {
        if (block.kind !== "paragraph") continue;
        for (const part of block.content) {
          if (typeof part !== "string") expect(cited).toContain(part.citation);
        }
      }
    }
  });

  it("time phases add up to the step durations", () => {
    for (const message of assistantMessages()) {
      if (message.status !== "done") continue;
      const phases = message.generation.phases.reduce(
        (total, phase) => total + phase.durationMs,
        0
      );
      expect(phases).toBe(answerDuration(message));
    }
  });
});
