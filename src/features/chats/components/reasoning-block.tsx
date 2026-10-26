"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import { describeSteps, stepKinds } from "@/features/chats/answer";
import { STEP_STYLE } from "@/features/chats/components/step-style";
import type { AssistantMessage } from "@/features/chats/model";
import { formatSeconds } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Свёрнутый ход ответа над текстом. Пока ответ пишется, блок раскрыт.
 * Нажатие на блок переводит открытую карту запроса на этот ответ.
 */
export function ReasoningBlock({
  message,
  onToggle,
}: {
  message: AssistantMessage;
  onToggle: () => void;
}) {
  const [open, setOpen] = useState(message.status === "streaming");

  return (
    <div className="rounded-lg border border-border bg-surface">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          onToggle();
        }}
        className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-[7px] text-left text-label hover:bg-hover"
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 text-muted-foreground transition-transform",
            open && "rotate-90"
          )}
        />
        <span className="font-medium">Рассуждения и действия</span>
        <span className="truncate text-subtle-foreground">
          {describeSteps(message)}
        </span>
        <span className="ml-auto flex shrink-0 gap-[3px]" aria-hidden>
          {stepKinds(message).map((kind) => (
            <span
              key={kind}
              className={cn("size-2 rounded-[2px]", STEP_STYLE[kind].swatch)}
            />
          ))}
        </span>
      </button>
      {open && (
        <ol className="flex flex-col gap-px pr-2.5 pb-2 pl-[30px]">
          {message.steps.map((step, index) => (
            <li
              key={index}
              className="flex items-baseline gap-2 text-label leading-normal"
            >
              <span
                className={cn(
                  "shrink-0 font-mono text-meta",
                  STEP_STYLE[step.kind].text
                )}
              >
                {step.title}
              </span>
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {step.summary}
              </span>
              {step.running ? (
                <Spinner
                  label="выполняется"
                  className={cn("size-[11px]", STEP_STYLE[step.kind].text)}
                />
              ) : (
                <span className="shrink-0 text-caption text-subtle-foreground">
                  {formatSeconds(step.durationMs)}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
