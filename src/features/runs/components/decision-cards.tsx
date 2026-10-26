"use client";

import { Lock, User } from "lucide-react";
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { anchorElementId, eventAnchor } from "@/features/runs/anchors";
import {
  DoneCheck,
  FileChips,
  WaitingPill,
} from "@/features/runs/components/run-badges";
import { findStep, stepAgent } from "@/features/runs/context";
import { decisionSummary, hiltChoicesOf } from "@/features/runs/narration";
import { createdFiles } from "@/features/runs/run-summary";
import { hiltName } from "@/features/runs/status";
import {
  useFeedHighlight,
  useRunStore,
} from "@/features/runs/store/run-store-context";
import { cn } from "@/lib/utils";

/**
 * Карточка решения человека: HILT или вопрос агента. Пока ждёт — жёлтая,
 * с вариантами и полем ввода; после ответа сворачивается до выбора.
 */
function DecisionCard({
  eventId,
  waiting,
  icon,
  title,
  lock,
  children,
}: {
  eventId: string;
  waiting: boolean;
  icon: ReactNode;
  title: string;
  lock: { label: string; tip: string };
  children: ReactNode;
}) {
  const anchor = eventAnchor(eventId);
  const highlighted = useFeedHighlight(anchor);

  return (
    <section
      id={anchorElementId(anchor)}
      aria-label={title}
      className={cn(
        "ml-8 flex flex-col gap-2.5 rounded-[10px] border px-3.5 pt-[11px] pb-3 transition-shadow duration-300",
        waiting
          ? "border-warning-border bg-warning-surface"
          : "border-border bg-surface",
        highlighted && "ring-3 ring-warning/25"
      )}
    >
      <header className="flex items-center gap-2">
        {icon}
        <h3 className="text-body font-semibold">{title}</h3>
        {waiting && <WaitingPill />}
        <span className="flex-1" />
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            className="inline-flex items-center gap-1 text-meta text-subtle-foreground"
          >
            <Lock aria-hidden className="size-3 stroke-2" />
            {lock.label}
          </TooltipTrigger>
          <TooltipContent align="end" className="max-w-[300px]">
            {lock.tip}
          </TooltipContent>
        </Tooltip>
      </header>
      {children}
    </section>
  );
}

/** Поле под вариантами: указание к выбору или ответ своими словами. */
function DecisionField({
  label,
  placeholder,
  value,
  onChange,
  onSubmit,
  submitLabel,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  /** Ответ отправляется Enter и кнопкой; указание уходит вместе с выбором. */
  onSubmit?: () => void;
  submitLabel?: string;
}) {
  return (
    <label className="flex items-center gap-1.5 rounded-lg border border-border-strong bg-surface py-1.5 pr-2 pl-2.5 focus-within:border-accent-border">
      <span className="sr-only">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (
            onSubmit &&
            event.key === "Enter" &&
            !event.nativeEvent.isComposing
          ) {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-ui outline-none placeholder:text-subtle-foreground"
      />
      {onSubmit && (
        <Button
          variant="primary"
          onClick={onSubmit}
          className="rounded-md px-2.5 py-1 text-label"
        >
          {submitLabel}
        </Button>
      )}
    </label>
  );
}

function DecisionResult({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-[7px] text-ui leading-normal text-body-foreground">
      <DoneCheck className="mt-[3px] size-[13px]" />
      <span>{children}</span>
    </p>
  );
}

/** HILT: решает только человек. Оркестратор готовит карточку и ждёт. */
export function HiltCard({
  eventId,
  visitId,
}: {
  eventId: string;
  visitId: string;
}) {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  const decideHilt = useRunStore((state) => state.decideHilt);
  const [note, setNote] = useState("");
  const visit = run.visits[visitId];
  if (!visit) throw new Error(`Нет остановки на HILT ${visitId}`);
  const choices = hiltChoicesOf(context, visit.nodeId);
  const decision = visit.decision;
  const chosen = decision && choices[decision.routeIndex];

  return (
    <DecisionCard
      eventId={eventId}
      waiting={!decision}
      icon={
        <span
          aria-hidden
          className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px] bg-warning-soft"
        >
          <span className="size-[9px] rotate-45 bg-hilt" />
        </span>
      }
      title={`HILT · ${hiltName(context, visit.nodeId)}`}
      lock={{
        label: "решаете вы",
        tip: "HILT решает только человек: оркестратор готовит карточку и ждёт, но пройти её сам не может",
      }}
    >
      {chosen ? (
        <DecisionResult>
          Вы выбрали {decisionSummary(chosen, decision.note)}
        </DecisionResult>
      ) : (
        <>
          <p className="text-title leading-[1.55]">
            {context.chat.briefs[visit.nodeId]}
          </p>
          <FileChips names={createdFiles(context, run)} />
          <div className="flex flex-wrap gap-1.5">
            {choices.map((choice, index) => (
              <Button
                key={choice.label}
                variant={choice.kind === "approve" ? "primary" : "outline"}
                onClick={() => {
                  decideHilt(visitId, index, note);
                  setNote("");
                }}
                className="py-1.5"
              >
                {choice.label}
                <span className="opacity-65">→ {choice.targetLabel}</span>
              </Button>
            ))}
          </div>
          <DecisionField
            label="Указание к выбору"
            placeholder="Указание к выбору · уйдёт следующему агенту вместе с решением"
            value={note}
            onChange={setNote}
          />
        </>
      )}
    </DecisionCard>
  );
}

/** Вопрос агента (ask_user): отвечает только человек. */
export function QuestionCard({
  eventId,
  stepId,
}: {
  eventId: string;
  stepId: string;
}) {
  const context = useRunStore((state) => state.context);
  const step = useRunStore((state) => state.run.steps[stepId]);
  const answerQuestion = useRunStore((state) => state.answerQuestion);
  const [answer, setAnswer] = useState("");
  const question = findStep(context, stepId).question;
  if (!question) throw new Error(`Шаг ${stepId} ничего не спрашивает`);
  const agent = stepAgent(context, stepId);
  const waiting = step?.status === "asking";

  return (
    <DecisionCard
      eventId={eventId}
      waiting={waiting}
      icon={
        <span
          aria-hidden
          className={cn(
            "inline-flex size-[22px] shrink-0 items-center justify-center rounded-[7px]",
            waiting
              ? "bg-warning-soft text-warning-foreground"
              : "bg-hover text-muted-foreground"
          )}
        >
          <User className="size-[13px] stroke-2" />
        </span>
      }
      title={`${agent.name} спрашивает`}
      lock={{
        label: "отвечаете вы",
        tip: "На вопрос агента отвечает только человек",
      }}
    >
      {waiting ? (
        <>
          <p className="text-title leading-[1.55]">{question.text}</p>
          <div className="flex flex-wrap gap-1.5">
            {question.options.map((option) => (
              <Button
                key={option}
                onClick={() => answerQuestion(stepId, option)}
                className="px-[11px]"
              >
                {option}
              </Button>
            ))}
          </div>
          <DecisionField
            label={`Ответ ${agent.dative}`}
            placeholder="Или ответьте своими словами…"
            value={answer}
            onChange={setAnswer}
            onSubmit={() => answerQuestion(stepId, answer)}
            submitLabel="Ответить"
          />
        </>
      ) : (
        step?.answer !== undefined && (
          <DecisionResult>Ваш ответ: «{step.answer}»</DecisionResult>
        )
      )}
    </DecisionCard>
  );
}
