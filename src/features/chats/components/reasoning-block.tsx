"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  describeSteps,
  liveStepLabel,
  reasoningMarks,
  stepTip,
  stepTitle,
  stepVisual,
} from "@/features/chats/answer";
import { STEP_STYLE } from "@/features/chats/components/step-style";
import type { AssistantMessage } from "@/features/chats/model";
import { formatSeconds } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Ход ответа одной строкой. Пока шаг идёт, строка называет текущее действие
 * и остаётся свёрнутой. Готовый ответ — «Рассуждения и действия»; клик по
 * шагу открывает подробности в ленте.
 */
export function ReasoningBlock({
  message,
  tail,
}: {
  message: AssistantMessage;
  /** Готовая подпись вместо числа шагов, когда макет её подменяет. */
  tail?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [openStep, setOpenStep] = useState<number | null>(null);
  const streaming = message.status === "streaming";
  const now = liveStepLabel(message);

  return (
    <div className="rounded-xl border-border flex flex-col border bg-surface shadow-[0_1px_2px_rgb(31_30_29/0.04)]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="rounded-xl text-body hover:bg-background flex h-10 w-full cursor-pointer items-center gap-2 px-3 text-left"
      >
        <Icon
          name="chevron-right"
          size="md"
          aria-hidden
          className={cn(
            "text-muted-foreground size-3 shrink-0 stroke-[2.6]",
            open && "rotate-90"
          )}
        />
        {streaming ? (
          <>
            <Spinner className="size-3 text-accent" />
            <span className="text-foreground">{now}</span>
          </>
        ) : (
          <span className="font-medium">Рассуждения и действия</span>
        )}
        <span className="text-edge">{tail ?? describeSteps(message)}</span>
        <span className="flex-1" />
        <span className="flex shrink-0 gap-1" aria-hidden>
          {reasoningMarks(message).map((mark) => {
            const style = STEP_STYLE[mark];
            return (
              <span
                key={mark}
                className={cn(
                  "inline-flex size-[22px] items-center justify-center rounded-full",
                  style.tile,
                  style.text
                )}
              >
                <Icon name={style.icon} size="sm" />
              </span>
            );
          })}
        </span>
      </button>
      {open && (
        <ol className="border-separator flex flex-col gap-0.5 border-t px-2 pt-1 pb-2.5">
          {message.steps.map((step, index) => {
            const visual = stepVisual(step);
            const style = STEP_STYLE[visual];
            const expanded = openStep === index;
            return (
              <li key={index} className="relative">
                {index < message.steps.length - 1 && (
                  <span
                    aria-hidden
                    className="bg-border absolute top-8 bottom-[-4px] left-5 w-px"
                  />
                )}
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenStep(expanded ? null : index)}
                  className="hover:bg-chrome flex w-full cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 text-left"
                >
                  <Tooltip>
                    <TooltipTrigger
                      tabIndex={-1}
                      render={
                        <span
                          className={cn(
                            "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full",
                            step.running ? "bg-accent-tint" : style.tile,
                            style.text
                          )}
                        />
                      }
                    >
                      {step.running ? (
                        <Spinner
                          label="выполняется"
                          className="size-3.5 text-accent"
                        />
                      ) : (
                        <Icon name={style.icon} size="sm" />
                      )}
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {stepTip(step)}
                    </TooltipContent>
                  </Tooltip>
                  <span className="flex min-w-0 flex-1 flex-col gap-px pt-0.5">
                    <span className="text-body font-medium">
                      {stepTitle(step)}
                    </span>
                    <span className="text-subtle-foreground text-ui leading-normal">
                      {step.summary}
                    </span>
                  </span>
                  <span className="text-label text-edge shrink-0 pt-0.5 tabular-nums">
                    {formatSeconds(step.durationMs)}
                  </span>
                </button>
                {expanded && (
                  <pre className="bg-chrome text-meta text-muted-foreground mt-0.5 mr-2 mb-1.5 ml-11 rounded-md px-3 py-2.5 font-mono leading-[1.6] break-words whitespace-pre-wrap">
                    {step.detail}
                  </pre>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
