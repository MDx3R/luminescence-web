import { describe, expect, it } from "vitest";

import { summarizeAgents } from "@/features/runs/agents-summary";
import {
  type RunContext,
  createRunContext,
  createRunState,
} from "@/features/runs/context";
import { buildGraphOverview } from "@/features/runs/graph-overview";
import type { RunChat, RunState } from "@/features/runs/model";
import { confirmQuestion } from "@/features/runs/narration";
import { sendToOrchestrator } from "@/features/runs/orchestrator";
import {
  answerQuestion,
  closePlan,
  completeStep,
  decideHilt,
  resolveConfirm,
  runPlan,
  stopRun,
  stopStep,
} from "@/features/runs/progress";
import { buildRunMap } from "@/features/runs/run-map";
import { listRunFiles, runTotals } from "@/features/runs/run-summary";
import { openVisitId, runChatStatus } from "@/features/runs/status";
import {
  describeStep,
  stepProgress,
  stepWhere,
  traceSummary,
  traceTone,
} from "@/features/runs/step-view";
import { GRAPHS } from "@/mocks/graphs";
import { DEMAND_FORECASTING_RUN } from "@/mocks/runs/demand-forecasting";
import { RAG_IN_HIGHER_EDUCATION_RUN } from "@/mocks/runs/rag-in-higher-education";

function setup(chat: RunChat): [RunContext, RunState] {
  const graph = GRAPHS.find((candidate) => candidate.id === chat.graph.id);
  if (!graph) throw new Error(`Нет графа ${chat.graph.id}`);
  const context = createRunContext(chat, graph);
  return [context, createRunState(context)];
}

function lastEvent(state: RunState) {
  return state.feed.at(-1);
}

function texts(state: RunState, since: number): string[] {
  return state.feed
    .slice(since)
    .flatMap((event) =>
      event.kind === "line" ||
      event.kind === "orchestrator" ||
      event.kind === "notice"
        ? [event.text]
        : [event.kind]
    );
}

/** Чат «Применение RAG…» дошёл до HILT «Проверка обзора». */
function atReviewHilt(): [RunContext, RunState] {
  const [context, initial] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
  let state = completeStep(context, initial, "practice-cases");
  state = completeStep(context, state, "requirements");
  return [context, state];
}

describe("run route", () => {
  it("lays the parallel coursework graph out in columns", () => {
    const [context] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    expect(
      context.columns.map((column) =>
        column.kind === "agents"
          ? column.agents.map((agent) => agent.id).join("+")
          : column.kind
      )
    ).toEqual([
      "input",
      "literature-analyst+practice-analyst+norm-controller",
      "hilt",
      "methodologist",
      "researcher+data-analyst",
      "writer",
      "reviewer",
      "hilt",
      "output",
    ]);
  });

  it("maps HILT rework choices to their target nodes", () => {
    const [context] = setup(DEMAND_FORECASTING_RUN);
    const finalCheck = context.columns[8];
    expect(finalCheck?.kind === "hilt" && finalCheck.choices).toEqual([
      {
        label: "Принять",
        kind: "approve",
        targetLabel: "Выход: .docx по ГОСТ 7.32",
        reworkNodeId: undefined,
      },
      {
        label: "Доработать текст",
        kind: "rework",
        targetLabel: "Писатель, затем снова сюда",
        reworkNodeId: "writer",
      },
      {
        label: "Доработать исследование",
        kind: "rework",
        targetLabel: "Исследователь",
        reworkNodeId: "researcher",
      },
    ]);
  });
});

describe("run progress", () => {
  it("waits for every parallel agent before stopping at HILT", () => {
    const [context, initial] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const halfway = completeStep(context, initial, "practice-cases");
    expect(halfway.feed).toHaveLength(initial.feed.length);
    expect(openVisitId(halfway)).toBeNull();

    const atHilt = completeStep(context, halfway, "requirements");
    expect(texts(atHilt, initial.feed.length)).toEqual([
      "все 3 агента этапа 2 закончили · остановился на HILT «Проверка обзора»",
      "hilt",
    ]);
    expect(atHilt.position).toBe(2);
    expect(atHilt.completed).toEqual([
      "literature-review",
      "practice-cases",
      "requirements",
    ]);
  });

  it("passes the HILT note to the next agent", () => {
    const [context, state] = atReviewHilt();
    const visitId = openVisitId(state)!;
    const approved = decideHilt(
      context,
      state,
      visitId,
      0,
      "препринты оставить"
    );
    expect(texts(approved, state.feed.length)).toEqual([
      "передал Методологу вместе с вашим указанием",
      "steps",
    ]);
    expect(approved.steps.methodology?.status).toBe("running");
    expect(approved.notes.methodology).toEqual(["препринты оставить"]);
    expect(openVisitId(approved)).toBeNull();
  });

  it("asks the user, then hands off to the next parallel stage", () => {
    const [context, state] = atReviewHilt();
    let next = decideHilt(context, state, openVisitId(state)!, 0, "");
    next = completeStep(context, next, "methodology");
    expect(next.steps.methodology?.status).toBe("asking");
    expect(lastEvent(next)?.kind).toBe("question");

    next = answerQuestion(next, "methodology", "Эмпирическое с опросом");
    const before = next.feed.length;
    next = completeStep(context, next, "methodology");
    expect(texts(next, before)).toEqual([
      "передал на этап 4: 2 агента работают параллельно",
      "steps",
    ]);

    next = completeStep(context, next, "survey-analysis");
    next = completeStep(context, next, "open-data");
    expect(texts(next, before + 2)).toEqual([
      "оба агента этапа 4 закончили · Писатель получил все входы",
      "steps",
    ]);
    expect(next.steps.writing?.status).toBe("running");
  });

  it("returns to the same HILT after rework", () => {
    const [context, state] = atReviewHilt();
    let next = decideHilt(
      context,
      state,
      openVisitId(state)!,
      1,
      "убрать препринты"
    );
    expect(texts(next, state.feed.length)).toEqual([
      "вернул Аналитику литературы на доработку",
      "steps",
    ]);
    expect(next.notes["review-rework"]).toEqual(["убрать препринты"]);

    const before = next.feed.length;
    next = completeStep(context, next, "review-rework");
    expect(texts(next, before)).toEqual([
      "Аналитик литературы закончил доработку · HILT «Проверка обзора» снова ждёт вас",
      "hilt",
    ]);
    expect(openVisitId(next)).not.toBeNull();
  });

  it("stops one agent while the rest of the stage keeps working", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const stopped = stopStep(context, state, "practice-cases");
    expect(stopped.steps["practice-cases"]?.status).toBe("stopped");
    expect(texts(stopped, state.feed.length)).toEqual([
      "Остановил агента «Аналитик практик вузов». Шаг не завершён, остальные агенты этапа работают дальше. HILT дождётся и этого агента. Напишите, что дальше: повторить шаг с указанием или вызвать другого агента.",
    ]);
  });

  it("stops the whole run until the next message", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const stopped = stopRun(state);
    expect(texts(stopped, state.feed.length)).toEqual([
      "Вы остановили выполнение: 2 агента ждут. Чат открыт: напишите оркестратору, чтобы продолжить.",
    ]);
    expect(runChatStatus(context, stopped)).toBeNull();

    const resumed = sendToOrchestrator(context, stopped, "продолжай", null);
    expect(resumed.state.stopped).toBe(false);
    expect(resumed.reply).toBe(
      "Продолжаю: «Аналитик практик вузов» и «Нормоконтролёр» работают с того места, где вы остановили выполнение."
    );
  });

  it("closes a plan without starting its steps", () => {
    const [context, state] = setup(DEMAND_FORECASTING_RUN);
    const turn = sendToOrchestrator(
      context,
      state,
      "Подготовить презентацию к защите",
      null
    );
    const planId = Object.keys(turn.state.plans)[0]!;
    const edited = closePlan(turn.state, planId, "edited");
    expect(edited.plans[planId]?.status).toBe("edited");
    expect(runPlan(context, edited, planId)).toBe(edited);
    expect(closePlan(edited, planId, "cancelled")).toBe(edited);
  });

  it("marks a plan done after its last step", () => {
    const [context, state] = setup(DEMAND_FORECASTING_RUN);
    const turn = sendToOrchestrator(
      context,
      state,
      "Учесть замечания Рецензента в главе 2",
      null
    );
    const planId = Object.keys(turn.state.plans)[0]!;
    let next = runPlan(context, turn.state, planId);
    next = completeStep(context, next, "chapter-2-rewrite");
    expect(next.plans[planId]?.status).toBe("running");
    next = completeStep(context, next, "chapter-2-recheck");
    expect(next.plans[planId]?.status).toBe("done");
  });

  it("clears the run stop when the user answers a question", () => {
    const [context, state] = atReviewHilt();
    let next = decideHilt(context, state, openVisitId(state)!, 0, "");
    next = stopRun(completeStep(context, next, "methodology"));
    next = answerQuestion(next, "methodology", "Эмпирическое с опросом");
    expect(next.stopped).toBe(false);
    expect(next.steps.methodology?.status).toBe("running");
  });
});

describe("orchestrator", () => {
  it("plans an off-graph agent and keeps the stage running", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const turn = sendToOrchestrator(
      context,
      state,
      "@Рецензент проверь обзор по методичке",
      null
    );
    expect(turn.reply).toBeNull();
    const [plan] = Object.values(turn.state.plans);
    expect(plan?.rows.map((row) => row.value).slice(1)).toEqual([
      "«проверь обзор по методичке»",
      "Обзор литературы.md, Методичка кафедры.pdf",
      "агенты этапа 2 работают дальше, их не останавливаю",
    ]);

    const planId = Object.keys(turn.state.plans)[0]!;
    let next = runPlan(context, turn.state, planId);
    expect(next.steps["early-review"]?.status).toBe("running");
    const before = next.feed.length;
    next = completeStep(context, next, "early-review");
    expect(texts(next, before)).toEqual([
      "Рецензент закончил · агенты этапа 2 работают дальше",
    ]);
  });

  it("asks before treating agreement as a HILT decision", () => {
    const [context, state] = atReviewHilt();
    const turn = sendToOrchestrator(context, state, "да, всё ок", null);
    const confirmId = Object.keys(turn.state.confirms)[0]!;
    expect(lastEvent(turn.state)?.kind).toBe("confirm");

    const accepted = resolveConfirm(context, turn.state, confirmId, true);
    expect(accepted.steps.methodology?.status).toBe("running");
    expect(accepted.confirms[confirmId]?.status).toBe("accepted");
    expect(confirmQuestion(context, "review-check")).toEqual({
      question:
        "Похоже на ответ на HILT «Проверка обзора». Выбрать «Одобрить» и передать работу Методологу?",
      accept: "Да, одобрить",
      choice: "Одобрить",
    });
  });

  it("passes notes only to the agents named in the message", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const turn = sendToOrchestrator(
      context,
      state,
      "Нормоконтролёр, добавь требования к приложениям",
      null
    );
    expect(turn.state.notes).toEqual({
      requirements: ["Нормоконтролёр, добавь требования к приложениям"],
    });
    expect(turn.reply).toBe(
      "Передал агенту «Нормоконтролёр», работу он не прерывает. Указание видно в карточке шага."
    );
  });

  it("answers questions about progress", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const turn = sendToOrchestrator(
      context,
      state,
      "Что сейчас происходит?",
      null
    );
    expect(turn.reply).toBe(
      "На этапе 2 параллельно работают «Аналитик практик вузов» и «Нормоконтролёр», «Аналитик литературы» уже закончил. Когда закончат все, граф остановится на HILT «Проверка обзора»: его решаете вы."
    );
  });

  it("continues a finished graph with a plan", () => {
    const [context, state] = setup(DEMAND_FORECASTING_RUN);
    const slides = sendToOrchestrator(
      context,
      state,
      "Подготовить презентацию к защите",
      null
    );
    expect(Object.values(slides.state.plans)[0]?.templateId).toBe(
      "defense-slides"
    );

    const rewrite = sendToOrchestrator(
      context,
      state,
      "Учесть замечания Рецензента в главе 2",
      null
    );
    const planId = Object.keys(rewrite.state.plans)[0]!;
    let next = runPlan(context, rewrite.state, planId);
    next = completeStep(context, next, "chapter-2-rewrite");
    expect(lastEvent(next)).toMatchObject({
      kind: "steps",
      stepIds: ["chapter-2-recheck"],
    });
    expect(next.clock).toBe(50);
  });

  it("does not take words starting like agreement for agreement", () => {
    const [context, state] = atReviewHilt();
    for (const message of [
      "Дай краткую сводку по обзору",
      "данные опроса не трогать",
    ]) {
      const turn = sendToOrchestrator(context, state, message, null);
      expect(turn.state.confirms).toEqual({});
      expect(turn.state.notes.methodology).toEqual([message]);
      expect(turn.reply).toBe(
        "Запомнил и передам Методологу, когда вы примете решение по HILT «Проверка обзора». Сам HILT я не прохожу."
      );
    }
  });

  it("passes the rest of an agreement to the next agent", () => {
    const [context, state] = atReviewHilt();
    const turn = sendToOrchestrator(
      context,
      state,
      "Одобряю, только убрать препринты",
      null
    );
    const confirmId = Object.keys(turn.state.confirms)[0]!;
    expect(turn.state.confirms[confirmId]?.note).toBe(
      "только убрать препринты"
    );

    const accepted = resolveConfirm(context, turn.state, confirmId, true);
    expect(accepted.notes.methodology).toEqual(["только убрать препринты"]);
    expect(texts(accepted, turn.state.feed.length)).toEqual([
      "передал Методологу вместе с вашим указанием",
      "steps",
    ]);
  });

  it("leaves the HILT alone when the user declines", () => {
    const [context, state] = atReviewHilt();
    const turn = sendToOrchestrator(context, state, "ок", null);
    const confirmId = Object.keys(turn.state.confirms)[0]!;
    const declined = resolveConfirm(context, turn.state, confirmId, false);
    expect(declined.confirms[confirmId]?.status).toBe("declined");
    expect(openVisitId(declined)).not.toBeNull();
    expect(texts(declined, turn.state.feed.length)).toEqual([
      "Понял, HILT не трогаю. Решение по HILT «Проверка обзора» остаётся за вами.",
    ]);
  });

  it("mentions a note left at HILT when the graph moves on", () => {
    const [context, state] = atReviewHilt();
    const turn = sendToOrchestrator(context, state, "учесть ГОСТ 7.32", null);
    const approved = decideHilt(
      context,
      turn.state,
      openVisitId(turn.state)!,
      0,
      ""
    );
    expect(approved.notes.methodology).toEqual(["учесть ГОСТ 7.32"]);
    expect(texts(approved, turn.state.feed.length)[0]).toBe(
      "передал Методологу вместе с вашим указанием"
    );
  });

  it("resumes a stopped run instead of answering the HILT", () => {
    const [context, state] = atReviewHilt();
    const turn = sendToOrchestrator(context, stopRun(state), "да", null);
    expect(turn.state.stopped).toBe(false);
    expect(turn.state.confirms).toEqual({});
    expect(turn.reply).toBe(
      "Продолжаю. HILT «Проверка обзора» по-прежнему ждёт вашего решения."
    );
  });

  it("restarts a stopped agent with the user's note", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const stopped = stopStep(context, state, "practice-cases");
    const turn = sendToOrchestrator(
      context,
      stopped,
      "возьми только российские вузы",
      null
    );
    expect(turn.state.steps["practice-cases"]?.status).toBe("running");
    expect(turn.state.notes["practice-cases"]).toEqual([
      "возьми только российские вузы",
    ]);
    expect(turn.reply).toBe(
      "Перезапускаю шаг «Аналитик практик вузов» с вашим указанием."
    );
  });
});

describe("run views", () => {
  it("reports the run status for the folder tree", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    expect(runChatStatus(context, state)).toEqual({
      status: "running",
      reason: "2 агента параллельно: Аналитик практик вузов, Нормоконтролёр",
    });
    const [hiltContext, atHilt] = atReviewHilt();
    expect(runChatStatus(hiltContext, atHilt)).toEqual({
      status: "waiting",
      reason: "HILT «Проверка обзора»",
    });
  });

  it("builds the run map with the parallel stage as one block", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const rows = buildRunMap(context, state);
    expect(rows.map((row) => row.kind)).toEqual([
      "node",
      "parallel",
      "node",
      "node",
      "parallel",
      "node",
      "node",
      "node",
      "node",
    ]);
    const stage = rows[1];
    expect(stage?.kind === "parallel" && stage.caption).toBe(
      "готово 1 из 3 · HILT ждёт всех"
    );
    const hilt = rows[2];
    expect(hilt?.kind === "node" && hilt.node.caption).toBe(
      "ждёт входы: 1 из 3"
    );
  });

  it("lists run files with their authors, newest first", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    expect(listRunFiles(context, state)).toEqual([
      {
        name: "Задание.md",
        authors: "вы; Аналитик литературы · изменён",
        at: "2026-10-25T14:06:00+03:00",
      },
      {
        name: "Обзор литературы.md",
        authors: "Аналитик литературы · создан",
        at: "2026-10-25T14:06:00+03:00",
      },
      {
        name: "Источники.bib",
        authors: "Аналитик литературы · создан",
        at: "2026-10-25T14:06:00+03:00",
      },
    ]);
  });

  it("sums the finished graph", () => {
    const [context, state] = setup(DEMAND_FORECASTING_RUN);
    expect(runTotals(context, state)).toEqual({
      minutes: 48,
      tokens: 1_078_000,
      costRub: 96,
    });
  });

  it("summarizes agents above the composer", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const summary = summarizeAgents(context, state);
    expect(summary.headline).toBe("2 агента работают");
    expect(summary.details).toBe("этап 2 «Литературный обзор» · готово 1 из 3");
    expect(summary.recent.map((row) => row.summary)).toEqual([
      "Отобрал 18 источников за 2019–2026 годы, 5 из них препринты arXiv без рецензии: пометил их отдельно, решать вам",
    ]);
  });

  it("describes a step for its card and history", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const running = describeStep(context, state, "requirements");
    expect(running.phase).toBe("running");
    expect(traceSummary(running)).toBe("3 действия пока");
    expect(stepWhere(context, "requirements")).toBe(
      "этап 2 «Литературный обзор» · параллельно с «Аналитик литературы» и «Аналитик практик вузов»"
    );
    expect(stepProgress(running)).toBe("идёт 6 мин");

    const done = describeStep(context, state, "literature-review");
    expect(traceSummary(done)).toBe("10 действий · 86k токенов");
    expect(stepProgress(done)).toBe("4 мин · 86k токенов · 8 ₽");
    expect(done.files).toHaveLength(3);
    expect(traceTone("ask_user")).toBe("ask");
    expect(traceTone("scholar.search")).toBe("tool");
  });

  it("tones the whole-graph edges by progress", () => {
    const [context, state] = setup(DEMAND_FORECASTING_RUN);
    const overview = buildGraphOverview(context, state);
    const tones = new Set(overview.edges.map((edge) => edge.tone));
    expect(tones).toEqual(new Set(["passed", "rework"]));
    // У финального HILT две дуги доработки, но подпись одна.
    const reworks = overview.edges.filter((edge) => edge.tone === "rework");
    expect(reworks).toHaveLength(4);
    expect(overview.labels).toHaveLength(3);

    const [ragContext, ragState] = atReviewHilt();
    const rag = buildGraphOverview(ragContext, ragState);
    const toneOf = (key: string) =>
      rag.edges.find((edge) => edge.key === key)?.tone;
    expect(toneOf("norm-controller→review-check")).toBe("current");
    expect(toneOf("review-check→methodologist")).toBe("ahead");
  });

  it("opens the task from the whole-graph view", () => {
    const [context, state] = setup(RAG_IN_HIGHER_EDUCATION_RUN);
    const input = buildGraphOverview(context, state).nodes[0];
    expect(input?.target).toEqual({
      kind: "feed",
      anchor: `event:${state.feed[0]!.id}`,
    });
  });
});
