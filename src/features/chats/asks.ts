import type {
  ActionConfirmation,
  AgentQuestion,
  ChatTranscript,
  ConfirmationDecision,
  ConfirmationKind,
  UserAsk,
} from "@/features/chats/model";

/** Ответ «Пропустить»: агент решает сам. */
export const SKIPPED_ANSWER = "—";

/** Что стоит на месте поля ввода. */
export type ComposerSlot = "confirm" | "question" | "composer";

export type AskState = {
  confirmations: ActionConfirmation[];
  /** Какой запрос на экране. null — карточка закрыта, поле ввода вернулось. */
  confirmationAt: number | null;
  decisions: ConfirmationDecision[];
  confirmationDraft: string;
  questions: AgentQuestion[];
  questionAt: number;
  answers: Record<string, string>;
  picks: Record<string, number[]>;
  custom: Record<string, string>;
  /** Карточка вопроса на месте поля, пока человек не ответил на все. */
  asking: boolean;
  /** Ответ уже уходил в ленту, и человек открыл вопрос снова. */
  edited: boolean;
};

export function initialAskState(transcript: ChatTranscript): AskState {
  const confirmations = transcript.confirmations ?? [];
  const questions = transcript.questions ?? [];
  const picks: Record<string, number[]> = {};
  for (const question of questions) {
    if (question.initialPicks) picks[question.id] = [...question.initialPicks];
  }
  return {
    confirmations,
    confirmationAt: confirmations.length > 0 ? 0 : null,
    decisions: [],
    confirmationDraft: "",
    questions,
    questionAt: 0,
    answers: {},
    picks,
    custom: {},
    asking: questions.length > 0 && confirmations.length === 0,
    edited: false,
  };
}

/** Карточка подтверждения или вопроса занимает слот поля ввода. */
export function composerSlot(state: AskState): ComposerSlot {
  if (state.confirmationAt !== null) return "confirm";
  if (state.asking && state.questions.length > 0) return "question";
  return "composer";
}

export function currentConfirmation(
  state: AskState
): ActionConfirmation | null {
  if (state.confirmationAt === null) return null;
  return state.confirmations[state.confirmationAt] ?? null;
}

export function currentQuestion(state: AskState): AgentQuestion | null {
  if (!state.asking) return null;
  return state.questions[state.questionAt] ?? null;
}

function decisionLine(
  confirmation: ActionConfirmation,
  kind: ConfirmationKind,
  words?: string
): string {
  if (kind === "allow") {
    const how = confirmation.danger ? "разрешено" : "разрешено один раз";
    return `${confirmation.label} · ${how}`;
  }
  if (kind === "always") {
    return `${confirmation.label} · разрешено в этом чате`;
  }
  if (kind === "words") {
    return `${confirmation.label} · вы ответили: «${words}»`;
  }
  return `${confirmation.label} · отклонено`;
}

function advance(
  state: AskState,
  confirmation: ActionConfirmation,
  kind: ConfirmationKind,
  words?: string
): AskState {
  // Повторное решение того же запроса заменяет строку, а не копит вторую.
  const decisions = [
    ...state.decisions.filter(
      (item) => item.confirmationId !== confirmation.id
    ),
    {
      confirmationId: confirmation.id,
      kind,
      line: decisionLine(confirmation, kind, words),
      words,
    },
  ];
  // Словами отвечают в обычное поле: очередь разрешений на этом кончается.
  if (kind === "words") {
    return {
      ...state,
      decisions,
      confirmationAt: null,
      confirmationDraft: "",
    };
  }
  const index = state.confirmations.findIndex(
    (item) => item.id === confirmation.id
  );
  const next = index + 1;
  return {
    ...state,
    decisions,
    confirmationDraft: "",
    confirmationAt: next < state.confirmations.length ? next : null,
  };
}

/**
 * Стрелки карточки: назад к уже показанному запросу, вперёд только если
 * текущий уже решён. Иначе следующий запрос появился бы раньше агента.
 */
export function showConfirmation(state: AskState, index: number): AskState {
  if (state.confirmationAt === null) return state;
  if (!state.confirmations[index] || index === state.confirmationAt) {
    return state;
  }
  if (index > state.confirmationAt) {
    const current = state.confirmations[state.confirmationAt];
    const decided = state.decisions.some(
      (item) => item.confirmationId === current?.id
    );
    if (!current || !decided) return state;
  }
  return { ...state, confirmationAt: index, confirmationDraft: "" };
}

export function allowConfirmation(state: AskState): AskState {
  const confirmation = currentConfirmation(state);
  if (!confirmation) return state;
  return advance(state, confirmation, "allow");
}

export function allowAlways(state: AskState): AskState {
  const confirmation = currentConfirmation(state);
  if (!confirmation?.allowAlways) return state;
  return advance(state, confirmation, "always");
}

export function rejectConfirmation(state: AskState): AskState {
  const confirmation = currentConfirmation(state);
  if (!confirmation) return state;
  return advance(state, confirmation, "reject");
}

export function setConfirmationDraft(
  state: AskState,
  confirmationDraft: string
): AskState {
  return { ...state, confirmationDraft };
}

/** «Ответить словами»: записать ответ и вернуть обычное поле ввода. */
export function replyInWords(state: AskState): AskState {
  const confirmation = currentConfirmation(state);
  const words = state.confirmationDraft.trim();
  if (!confirmation || words === "") return state;
  return advance(state, confirmation, "words", words);
}

function answerQuestion(
  state: AskState,
  question: AgentQuestion,
  text: string
): AskState {
  const answers = { ...state.answers, [question.id]: text };
  const nextOpen = state.questions.findIndex(
    (item, index) => index > state.questionAt && answers[item.id] === undefined
  );
  if (nextOpen >= 0) return { ...state, answers, questionAt: nextOpen };
  const settled = state.questions.every(
    (item) => answers[item.id] !== undefined
  );
  if (settled) return { ...state, answers, asking: false };
  const earlier = state.questions.findIndex(
    (item) => answers[item.id] === undefined
  );
  return { ...state, answers, questionAt: Math.max(earlier, 0) };
}

export function pickQuestionOption(
  state: AskState,
  optionIndex: number
): AskState {
  const question = currentQuestion(state);
  const option = question?.options[optionIndex];
  if (!question || !option) return state;
  if (question.multi) {
    const selected = state.picks[question.id] ?? [];
    const picks = selected.includes(optionIndex)
      ? selected.filter((index) => index !== optionIndex)
      : [...selected, optionIndex].sort((a, b) => a - b);
    return { ...state, picks: { ...state.picks, [question.id]: picks } };
  }
  return answerQuestion(state, question, option.label);
}

export function setQuestionCustom(state: AskState, text: string): AskState {
  const question = currentQuestion(state);
  if (!question) return state;
  return { ...state, custom: { ...state.custom, [question.id]: text } };
}

export function submitQuestion(state: AskState): AskState {
  const question = currentQuestion(state);
  if (!question?.multi) return state;
  const selected = state.picks[question.id] ?? [];
  const custom = (state.custom[question.id] ?? "").trim();
  const parts = selected.flatMap((index) => {
    const option = question.options[index];
    return option ? [option.label] : [];
  });
  if (custom) parts.push(custom);
  if (parts.length === 0) return state;
  return answerQuestion(state, question, parts.join(", "));
}

export function sendQuestionCustom(state: AskState): AskState {
  const question = currentQuestion(state);
  if (!question) return state;
  if (question.multi) return submitQuestion(state);
  const text = (state.custom[question.id] ?? "").trim();
  if (text === "") return state;
  return answerQuestion(state, question, text);
}

export function skipQuestion(state: AskState): AskState {
  const question = currentQuestion(state);
  if (!question) return state;
  return answerQuestion(state, question, SKIPPED_ANSWER);
}

export function showQuestion(state: AskState, index: number): AskState {
  const question = state.questions[index];
  if (!state.asking || !question) return state;
  if (index > state.questionAt) {
    const current = state.questions[state.questionAt];
    if (!current || state.answers[current.id] === undefined) return state;
  }
  return { ...state, questionAt: index };
}

/** Снова открыть вопрос на месте поля, с прежним выбором. */
export function reopenQuestion(state: AskState, index: number): AskState {
  if (!state.questions[index]) return state;
  return { ...state, asking: true, questionAt: index, edited: true };
}

export function questionAsks(state: AskState): UserAsk[] {
  return state.questions.map((question) => {
    const text = state.answers[question.id] ?? "";
    const skipped = text === SKIPPED_ANSWER;
    return {
      prompt: question.prompt,
      text: skipped ? "" : text,
      skipped,
    };
  });
}

export function questionsSettled(state: AskState): boolean {
  return (
    state.questions.length > 0 &&
    !state.asking &&
    state.questions.every(
      (question) => state.answers[question.id] !== undefined
    )
  );
}

/**
 * Мок-ответ после вопросов обзора литературы. Год в тексте зависит от
 * выбранного периода; модель не вызывается.
 */
export function mockedQuestionFollowUp(
  answers: Record<string, string>,
  edited: boolean
): string {
  const period = answers.period ?? "";
  const years =
    period === "Последние 3 года"
      ? " за 2023–2026"
      : period === "Последние 5 лет"
        ? " за 2021–2026"
        : "";
  const lead = edited ? "Пересобрал с новыми ответами. " : "";
  return `${lead}Нашёл 14 публикаций${years} и собрал черновик обзора: три поколения RAG, метрики качества ответов и применение в вузах. Черновик — в документе «Глава 1. Обзор литературы».`;
}

const FOUND_WITH_WEB =
  "Нашёл три свежие работы 2025–2026 годов и добавил их в «Заметки к теме». Устаревших черновиков два — они повторяют текст главы 1.";
const FOUND_WITHOUT_WEB =
  "Без интернета добавил в «Заметки к теме» две работы из источников папки. Устаревших черновиков два — они повторяют текст главы 1.";
const DONE_REMOVED = "Готово: заметки обновлены, черновики в корзине.";
const DONE_KEPT = "Готово: заметки обновлены, черновики оставил на месте.";
const DONE_REASONING = "6 шагов · 21,7 с";

export type ConfirmationEpilogue = {
  middle: string | null;
  closing: string | null;
  reasoning: string | null;
};

/**
 * Текст после решений на макете Confirm. Абзац поиска появляется, когда
 * очередь ушла дальше первого запроса. Закрывающая фраза и счётчик —
 * когда решены все запросы.
 */
export function confirmationEpilogue(state: AskState): ConfirmationEpilogue {
  const empty: ConfirmationEpilogue = {
    middle: null,
    closing: null,
    reasoning: null,
  };
  const web = state.confirmations.find((item) => item.icon === "web");
  if (!web) return empty;
  const webDecision = state.decisions.find(
    (item) => item.confirmationId === web.id
  );
  const decided = (id: string) =>
    state.decisions.some((item) => item.confirmationId === id);
  const finished =
    state.confirmationAt === null &&
    state.confirmations.every((item) => decided(item.id));
  const movedOn = state.confirmationAt !== null && state.confirmationAt > 0;
  if (!webDecision || (!movedOn && !finished)) return empty;
  const searched =
    webDecision.kind === "allow" || webDecision.kind === "always";
  const deletion = state.confirmations.find((item) => item.icon === "delete");
  const deletionDecision = deletion
    ? state.decisions.find((item) => item.confirmationId === deletion.id)
    : undefined;
  return {
    middle: searched ? FOUND_WITH_WEB : FOUND_WITHOUT_WEB,
    closing: finished
      ? deletionDecision?.kind === "allow"
        ? DONE_REMOVED
        : DONE_KEPT
      : null,
    reasoning: finished ? DONE_REASONING : null,
  };
}
