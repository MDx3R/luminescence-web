"use client";

import { type ReactNode, useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { answerMetrics, citedHits, isToolStep } from "@/features/chats/answer";
import { CitationNumber } from "@/features/chats/components/citation";
import { STEP_STYLE } from "@/features/chats/components/step-style";
import type {
  AnswerStep,
  AssistantMessage,
  ChatMessage,
  SourceHit,
  UserMessage,
} from "@/features/chats/model";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { formatRelevance, formatSeconds } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Карта запроса: запрос, сводка и ход выбранного ответа, его источники. */
export function RequestMap() {
  const messages = useChatStore((state) => state.messages);
  const mapMessageId = useChatStore((state) => state.mapMessageId);
  const found = findAnswer(messages, mapMessageId);

  if (!found) {
    return (
      <p className="p-4 text-ui text-subtle-foreground">
        Карта появится после первого ответа.
      </p>
    );
  }
  const { answer, query } = found;
  const cited = citedHits(answer);

  return (
    <div className="flex flex-col gap-4 px-4 pt-3.5 pb-5">
      <MapSection
        title={
          answer.status === "streaming" ? "запрос · ответ пишется" : "запрос"
        }
      >
        <p className="rounded-lg bg-chrome px-2.5 py-2 text-ui leading-normal">
          {query}
        </p>
      </MapSection>
      <dl className="grid grid-cols-2 gap-2">
        {answerMetrics(answer).map((metric) => (
          <div
            key={metric.label}
            className="rounded-lg border border-separator px-2.5 py-[7px]"
          >
            <dt className="text-caption text-subtle-foreground">
              {metric.label}
            </dt>
            <dd className="truncate text-ui font-medium">{metric.value}</dd>
          </div>
        ))}
      </dl>
      <MapSection title="ход ответа">
        {/* Раскрытый шаг относится к ответу: при смене ответа сбрасывается. */}
        <StepTimeline key={answer.id} steps={answer.steps} />
      </MapSection>
      <MapSection
        title={`источники · ${cited.length} в ответе из ${answer.hits.length}`}
      >
        <ul className="flex flex-col gap-1.5">
          {answer.hits.map((hit) => (
            <FoundSource key={hit.source.id} hit={hit} />
          ))}
        </ul>
      </MapSection>
    </div>
  );
}

/** Ответ и запрос, на который он отвечает: ближайшее сообщение выше. */
function findAnswer(
  messages: ChatMessage[],
  answerId: string | null
): { answer: AssistantMessage; query: string } | null {
  const index = messages.findIndex((message) => message.id === answerId);
  const answer = messages[index];
  if (!answer || answer.role !== "assistant") return null;
  const query = messages
    .slice(0, index)
    .findLast((message): message is UserMessage => message.role === "user");
  return { answer, query: query?.text ?? "" };
}

function MapSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="pb-0.5 font-mono text-caption font-normal text-subtle-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

function StepTimeline({ steps }: { steps: AnswerStep[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <ol className="flex flex-col pt-0.5">
      {steps.map((step, index) => {
        const style = STEP_STYLE[step.kind];
        const Icon = style.icon;
        const open = openIndex === index;
        return (
          <li key={index} className="flex gap-2.5">
            <div className="flex w-[26px] shrink-0 flex-col items-center">
              <span
                aria-hidden
                className={cn(
                  "inline-flex size-[26px] shrink-0 items-center justify-center rounded-lg",
                  style.tile,
                  style.text,
                  step.running &&
                    cn(
                      "ring-[1.5px] ring-offset-2 ring-offset-surface",
                      style.ring
                    )
                )}
              >
                <Icon className="size-3.5 stroke-[1.9]" />
              </span>
              {index < steps.length - 1 && (
                <span className="min-h-2.5 w-[1.5px] flex-1 bg-border" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-3">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIndex(open ? null : index)}
                className="-mt-px -ml-1.5 flex w-full cursor-pointer flex-col gap-0.5 rounded-md px-1.5 py-[3px] text-left hover:bg-hover"
              >
                <span className="flex w-full items-center gap-1.5">
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-ui font-medium",
                      isToolStep(step) && "font-mono"
                    )}
                  >
                    {step.title}
                  </span>
                  {step.running && (
                    <Spinner label="выполняется" className={style.text} />
                  )}
                  <span className="text-caption whitespace-nowrap text-subtle-foreground">
                    {formatSeconds(step.durationMs)}
                  </span>
                </span>
                <span className="text-label leading-[1.45] text-muted-foreground">
                  {step.summary}
                </span>
              </button>
              {open && (
                <pre className="mt-1.5 rounded-md border border-separator bg-inset px-2.5 py-2 font-mono text-caption leading-[1.6] whitespace-pre-wrap text-body-foreground">
                  {step.detail}
                </pre>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function FoundSource({ hit }: { hit: SourceHit }) {
  const { source, citation, relevance } = hit;

  return (
    <li
      className={cn(
        "flex items-start gap-2 rounded-md border border-separator px-2 py-1.5",
        citation === undefined && "opacity-70"
      )}
    >
      {citation === undefined ? (
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            role="img"
            tabIndex={0}
            aria-label="Просмотрен, в ответе не использован"
            className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-dashed border-input text-micro text-subtle-foreground"
          >
            –
          </TooltipTrigger>
          <TooltipContent>Просмотрен, в ответе не использован</TooltipContent>
        </Tooltip>
      ) : (
        <CitationNumber citation={citation} />
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-label font-medium">{source.name}</span>
        <span className="text-caption text-subtle-foreground">
          {source.location}
        </span>
      </span>
      <span className="font-mono text-micro text-subtle-foreground">
        {relevance === undefined ? "веб" : formatRelevance(relevance)}
      </span>
    </li>
  );
}
