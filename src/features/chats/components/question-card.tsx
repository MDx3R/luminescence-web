"use client";

import {
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
} from "lucide-react";
import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  currentQuestion,
  pickQuestionOption,
  sendQuestionCustom,
  setQuestionCustom,
  showQuestion,
  skipQuestion,
  submitQuestion,
} from "@/features/chats/asks";
import { AskSlot } from "@/features/chats/components/ask-slot";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { cn } from "@/lib/utils";

/**
 * Вопрос агента на месте поля ввода: варианты, свой ответ и пропуск.
 * Выбор уходит в ленту как сообщение человека, поле возвращается.
 */
export function QuestionCard() {
  const asks = useChatStore((state) => state.asks);
  const setAsks = useChatStore((state) => state.setAsks);
  const question = currentQuestion(asks);
  if (!question) return null;
  const open = question;

  const many = asks.questions.length > 1;
  const custom = asks.custom[question.id] ?? "";
  const picks = asks.picks[question.id] ?? [];
  const saved = asks.answers[question.id];
  const canNext =
    asks.questionAt < asks.questions.length - 1 && saved !== undefined;
  const noSelection = picks.length === 0 && custom.trim() === "";

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const tag = (event.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const digit = Number(event.key);
    if (digit >= 1 && digit <= open.options.length) {
      event.preventDefault();
      setAsks(pickQuestionOption(asks, digit - 1));
      return;
    }
    if (event.key === "Enter" && open.multi) {
      event.preventDefault();
      setAsks(submitQuestion(asks));
    }
  }

  return (
    <AskSlot label="Вопрос агента" role="group" onKeyDown={onKeyDown}>
      <div className="flex h-9 items-center gap-1.5 pr-1.5 pl-3.5">
        <span
          aria-hidden
          className="size-1.5 shrink-0 rounded-full bg-warning"
        />
        <span className="text-label text-subtle-foreground">Вопрос агента</span>
        <span className="flex-1" />
        {many && (
          <>
            <IconButton
              label="Предыдущий вопрос"
              size="action"
              tooltipSide="top"
              disabled={asks.questionAt === 0}
              className="disabled:opacity-40"
              onClick={() => setAsks(showQuestion(asks, asks.questionAt - 1))}
            >
              <ChevronLeft className="stroke-[2.25]" />
            </IconButton>
            <span className="text-label text-subtle-foreground tabular-nums">
              {asks.questionAt + 1} из {asks.questions.length}
            </span>
            <IconButton
              label="Следующий вопрос"
              size="action"
              tooltipSide="top"
              disabled={!canNext}
              className="disabled:opacity-40"
              onClick={() => setAsks(showQuestion(asks, asks.questionAt + 1))}
            >
              <ChevronRight className="stroke-[2.25]" />
            </IconButton>
          </>
        )}
      </div>
      <div className="px-3.5 pb-2 text-[15px] font-medium">
        {question.prompt}
      </div>
      <div
        role="listbox"
        aria-label={question.prompt}
        aria-multiselectable={question.multi}
        className="flex flex-col px-1.5"
      >
        {question.options.map((option, index) => {
          const on = question.multi
            ? picks.includes(index)
            : saved === option.label;
          return (
            <button
              key={option.label}
              type="button"
              role="option"
              aria-selected={on}
              onClick={() => setAsks(pickQuestionOption(asks, index))}
              className="group flex w-full cursor-pointer items-start gap-2.5 rounded-lg border-0 bg-transparent px-2 py-[7px] text-left text-title leading-5 text-foreground hover:bg-chrome"
            >
              {question.multi ? (
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded border-[1.5px] border-checkbox bg-surface text-white",
                    on && "border-accent bg-accent"
                  )}
                >
                  {on && <Check className="size-2.5 stroke-[3]" />}
                </span>
              ) : (
                <span
                  className={cn(
                    "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-hover text-meta font-medium text-muted-foreground group-hover:bg-active group-hover:text-foreground",
                    on &&
                      "bg-accent text-white group-hover:bg-accent group-hover:text-white"
                  )}
                >
                  {index + 1}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span>{option.label}</span>
                {option.recommended && (
                  <span className="ml-1.5 inline-flex h-[18px] items-center rounded-full bg-accent-soft px-[7px] align-[1px] text-caption font-medium text-link">
                    рекомендую
                  </span>
                )}
                {option.subtitle && (
                  <span className="block text-label leading-[17px] text-subtle-foreground">
                    {option.subtitle}
                  </span>
                )}
              </span>
            </button>
          );
        })}
        <label className="flex cursor-text items-start gap-2.5 rounded-lg px-2 py-[7px]">
          <span
            aria-hidden
            className="inline-flex size-5 shrink-0 items-center justify-center text-edge"
          >
            <Pencil className="size-3.5 stroke-[2.25]" />
          </span>
          <input
            value={custom}
            onChange={(event) =>
              setAsks(setQuestionCustom(asks, event.target.value))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" && custom.trim() !== "") {
                event.preventDefault();
                event.stopPropagation();
                setAsks(sendQuestionCustom(asks));
              }
            }}
            placeholder="Свой вариант…"
            aria-label="Свой вариант"
            className="h-5 min-w-0 flex-1 border-0 bg-transparent text-title text-foreground caret-accent outline-none placeholder:text-edge"
          />
          {custom.trim() !== "" && (
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label="Ответить"
                onClick={() => setAsks(sendQuestionCustom(asks))}
                className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground p-0 text-background"
              >
                <ArrowUp className="size-3.5 stroke-[2.25]" />
              </TooltipTrigger>
              <TooltipContent side="top">Ответить · Enter</TooltipContent>
            </Tooltip>
          )}
        </label>
      </div>
      <div className="flex items-center gap-1.5 px-2 pt-1.5 pb-2">
        <span className="flex-1" />
        <Button
          variant="ghost"
          className="h-[30px] rounded-lg px-2.5 text-ui"
          onClick={() => setAsks(skipQuestion(asks))}
        >
          Пропустить
        </Button>
        {question.multi && (
          <Button
            variant="primary"
            disabled={noSelection}
            className="h-[30px] rounded-lg px-3 text-ui font-medium hover:bg-body-foreground"
            onClick={() => setAsks(submitQuestion(asks))}
          >
            Ответить
          </Button>
        )}
      </div>
    </AskSlot>
  );
}
