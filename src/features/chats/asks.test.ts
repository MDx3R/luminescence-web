import { describe, expect, it } from "vitest";

import {
  allowAlways,
  allowConfirmation,
  composerSlot,
  confirmationEpilogue,
  currentConfirmation,
  initialAskState,
  mockedQuestionFollowUp,
  pickQuestionOption,
  rejectConfirmation,
  replyInWords,
  sendQuestionCustom,
  setConfirmationDraft,
  setQuestionCustom,
  showConfirmation,
  skipQuestion,
  submitQuestion,
} from "@/features/chats/asks";
import type { AssistantMessage, ChatTranscript } from "@/features/chats/model";
import { createChatStore } from "@/features/chats/store/chat-store";
import { FRESH_PAPERS_CHAT, RAG_REVIEW_CHAT } from "@/mocks/chats/ask-chats";
import { PRESETS } from "@/mocks/presets";

const analyst = PRESETS.find((preset) => preset.id === "literature-analyst")!;
const universal = PRESETS.find(
  (preset) => preset.id === "universal-assistant"
)!;

function oneQuestion(): ChatTranscript {
  const question = RAG_REVIEW_CHAT.questions?.[0];
  if (!question) throw new Error("нет вопроса о периоде");
  return { ...RAG_REVIEW_CHAT, questions: [question] };
}

describe("confirmation actions", () => {
  it("keeps the card in the composer slot until the person decides", () => {
    const state = initialAskState(FRESH_PAPERS_CHAT);
    expect(composerSlot(state)).toBe("confirm");
    expect(currentConfirmation(state)?.title).toBe("Искать в интернете?");
    expect(currentConfirmation(state)?.allowAlways).toBe(true);
  });

  it("allows once and shows the next request", () => {
    const next = allowConfirmation(initialAskState(FRESH_PAPERS_CHAT));
    expect(composerSlot(next)).toBe("confirm");
    expect(currentConfirmation(next)?.title).toBe("Удалить 2 файла из папки?");
    expect(next.decisions[0]).toMatchObject({
      kind: "allow",
      line: "Поиск в интернете · разрешено один раз",
    });
  });

  it("allows the safe action for the whole chat", () => {
    const next = allowAlways(initialAskState(FRESH_PAPERS_CHAT));
    expect(next.decisions[0]).toMatchObject({
      kind: "always",
      line: "Поиск в интернете · разрешено в этом чате",
    });
    expect(currentConfirmation(next)?.allowAlways).toBe(false);
    expect(allowAlways(next)).toBe(next);
  });

  it("rejects and keeps a quiet line", () => {
    const next = rejectConfirmation(initialAskState(FRESH_PAPERS_CHAT));
    expect(next.decisions[0]?.line).toBe("Поиск в интернете · отклонено");
  });

  it("returns the composer when the person replies in words", () => {
    const drafted = setConfirmationDraft(
      initialAskState(FRESH_PAPERS_CHAT),
      "  только источники папки  "
    );
    const next = replyInWords(drafted);
    expect(composerSlot(next)).toBe("composer");
    expect(next.decisions).toEqual([
      {
        confirmationId: "web",
        kind: "words",
        line: "Поиск в интернете · вы ответили: «только источники папки»",
        words: "только источники папки",
      },
    ]);
    const empty = initialAskState(FRESH_PAPERS_CHAT);
    expect(replyInWords(empty)).toBe(empty);
  });

  it("stores the decision in the chat and does not call a model", () => {
    const store = createChatStore(FRESH_PAPERS_CHAT, analyst);
    const before = store.getState().messages.length;
    store.getState().setAsks(allowConfirmation(store.getState().asks));
    store
      .getState()
      .setAsks(setConfirmationDraft(store.getState().asks, "оставь черновики"));
    store.getState().setAsks(replyInWords(store.getState().asks));
    expect(composerSlot(store.getState().asks)).toBe("composer");
    expect(store.getState().asks.decisions.map((item) => item.kind)).toEqual([
      "allow",
      "words",
    ]);
    expect(store.getState().messages).toHaveLength(before);
  });

  it("goes back to a decided request and replaces that decision", () => {
    const allowed = allowConfirmation(initialAskState(FRESH_PAPERS_CHAT));
    const back = showConfirmation(allowed, 0);
    expect(currentConfirmation(back)?.title).toBe("Искать в интернете?");
    const rejected = rejectConfirmation(back);
    expect(rejected.decisions).toEqual([
      {
        confirmationId: "web",
        kind: "reject",
        line: "Поиск в интернете · отклонено",
        words: undefined,
      },
    ]);
    expect(currentConfirmation(rejected)?.title).toBe(
      "Удалить 2 файла из папки?"
    );
  });

  it("shows the search paragraph once the queue moves on", () => {
    const next = allowConfirmation(initialAskState(FRESH_PAPERS_CHAT));
    expect(confirmationEpilogue(next)).toEqual({
      middle:
        "Нашёл три свежие работы 2025–2026 годов и добавил их в «Заметки к теме». Устаревших черновиков два — они повторяют текст главы 1.",
      closing: null,
      reasoning: null,
    });
  });

  it("closes the thread after Enter and Escape the way the artboard does", () => {
    const searched = allowConfirmation(initialAskState(FRESH_PAPERS_CHAT));
    const finished = rejectConfirmation(searched);
    expect(confirmationEpilogue(finished)).toEqual({
      middle:
        "Нашёл три свежие работы 2025–2026 годов и добавил их в «Заметки к теме». Устаревших черновиков два — они повторяют текст главы 1.",
      closing: "Готово: заметки обновлены, черновики оставил на месте.",
      reasoning: "6 шагов · 21,7 с",
    });
    expect(composerSlot(finished)).toBe("composer");
  });

  it("says the drafts are in the trash when deletion is allowed", () => {
    const finished = allowConfirmation(
      allowConfirmation(initialAskState(FRESH_PAPERS_CHAT))
    );
    expect(confirmationEpilogue(finished).closing).toBe(
      "Готово: заметки обновлены, черновики в корзине."
    );
  });

  it("does not open the next request before this one is decided", () => {
    const state = initialAskState(FRESH_PAPERS_CHAT);
    expect(showConfirmation(state, 1)).toBe(state);
    const back = showConfirmation(allowConfirmation(state), 0);
    const forward = showConfirmation(back, 1);
    expect(currentConfirmation(forward)?.id).toBe("del");
  });
});

describe("question card in the composer slot", () => {
  it("stays in place of the composer until every question is answered", () => {
    let state = initialAskState(RAG_REVIEW_CHAT);
    expect(composerSlot(state)).toBe("question");
    state = pickQuestionOption(state, 0);
    expect(composerSlot(state)).toBe("question");
    expect(state.answers.period).toBe("Последние 3 года");
    state = submitQuestion(state);
    expect(composerSlot(state)).toBe("composer");
    expect(state.answers.src).toBe("Источники папки, Интернет");
  });

  it("posts one chosen option and restores the composer", () => {
    let state = initialAskState(oneQuestion());
    expect(composerSlot(state)).toBe("question");
    state = pickQuestionOption(state, 1);
    expect(composerSlot(state)).toBe("composer");
    expect(state.answers.period).toBe("Последние 5 лет");
  });

  it("posts a custom answer the same way", () => {
    const empty = initialAskState(oneQuestion());
    expect(sendQuestionCustom(empty)).toBe(empty);
    let state = setQuestionCustom(empty, "  с 2019 года  ");
    state = sendQuestionCustom(state);
    expect(composerSlot(state)).toBe("composer");
    expect(state.answers.period).toBe("с 2019 года");
  });

  it("skips without leaving the card when another question is open", () => {
    const state = skipQuestion(initialAskState(RAG_REVIEW_CHAT));
    expect(composerSlot(state)).toBe("question");
    expect(state.answers.period).toBe("—");
  });

  it("writes the answers into the thread and restores the composer", () => {
    const store = createChatStore(RAG_REVIEW_CHAT, universal);
    const before = store.getState().messages.length;
    expect(composerSlot(store.getState().asks)).toBe("question");

    store.getState().setAsks(pickQuestionOption(store.getState().asks, 0));
    expect(composerSlot(store.getState().asks)).toBe("question");
    expect(store.getState().messages).toHaveLength(before);

    store.getState().setAsks(submitQuestion(store.getState().asks));
    expect(composerSlot(store.getState().asks)).toBe("composer");

    const added = store.getState().messages.slice(before);
    expect(added[0]).toMatchObject({
      role: "user",
      asks: [
        {
          prompt: "За какой период брать публикации?",
          text: "Последние 3 года",
          skipped: false,
        },
        {
          prompt: "Где искать публикации?",
          text: "Источники папки, Интернет",
          skipped: false,
        },
      ],
    });
    const followUp = added[1];
    expect(followUp?.role).toBe("assistant");
    if (followUp?.role !== "assistant" || followUp.status !== "done") {
      throw new Error("ожидался готовый мок-ответ");
    }
    expect(answerText(followUp)).toBe(
      mockedQuestionFollowUp({ period: "Последние 3 года" }, false)
    );
    expect(answerText(followUp)).toContain(" за 2023–2026");
    expect(followUp.presentedAs?.name).toBe("Научный руководитель");
  });

  it("reopens the question card and drops the posted reply", () => {
    const store = createChatStore(oneQuestion(), universal);
    store.getState().setAsks(pickQuestionOption(store.getState().asks, 0));
    expect(composerSlot(store.getState().asks)).toBe("composer");
    const length = store.getState().messages.length;

    store.getState().editQuestion(0);
    expect(composerSlot(store.getState().asks)).toBe("question");
    expect(store.getState().messages).toHaveLength(length - 2);

    store.getState().setAsks(pickQuestionOption(store.getState().asks, 2));
    const followUp = store.getState().messages.at(-1);
    if (followUp?.role !== "assistant" || followUp.status !== "done") {
      throw new Error("ожидался готовый мок-ответ");
    }
    expect(answerText(followUp)).toContain("Пересобрал с новыми ответами.");
  });
});

function answerText(message: AssistantMessage): string {
  const block = message.blocks[0];
  if (!block || block.kind !== "paragraph") return "";
  const part = block.content[0];
  return typeof part === "string" ? part : "";
}
