"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";

import { Icon } from "@/components/icon";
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
 * Вопрос агента на месте поля ввода. Цифра отвечает на один выбор,
 * свой текст уходит по Enter, несколько галочек собирает «Ответить».
 */
export function QuestionCard() {
  const asks = useChatStore((state) => state.asks);
  const setAsks = useChatStore((state) => state.setAsks);
  const cardRef = useRef<HTMLDivElement>(null);
  const question = currentQuestion(asks);

  // Клавиши 1–9 слушает карточка, а не окно: фокус ставится при появлении.
  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  if (!question) return null;
  const open = question;
  const many = asks.questions.length > 1;
  const custom = asks.custom[question.id] ?? "";
  const picks = asks.picks[question.id] ?? [];
  const saved = asks.answers[question.id];
  const filled = custom.trim() !== "";
  const canNext =
    asks.questionAt < asks.questions.length - 1 && saved !== undefined;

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
    <AskSlot
      label="Вопрос агента"
      role="group"
      cardRef={cardRef}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-[var(--space-2-5)]">
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-wait"
          />
          <span className="text-ui-meta text-subtle">
            Вопрос агента
          </span>
        </span>
        <span className="flex-1" />
        {many && (
          <>
            <PagerButton
              label="Предыдущий вопрос"
              disabled={asks.questionAt === 0}
              onClick={() => setAsks(showQuestion(asks, asks.questionAt - 1))}
            >
              <Icon name="chevron-left" size="sm" />
            </PagerButton>
            <span className="text-ui-meta text-subtle tabular-nums">
              {asks.questionAt + 1} из {asks.questions.length}
            </span>
            <PagerButton
              label="Следующий вопрос"
              disabled={!canNext}
              onClick={() => setAsks(showQuestion(asks, asks.questionAt + 1))}
            >
              <Icon name="chevron-right" size="sm" />
            </PagerButton>
          </>
        )}
      </div>
      <div className="mt-3">
        <p className="pb-2 text-ui font-medium">{question.prompt}</p>
        <div
          role="listbox"
          aria-label={question.prompt}
          aria-multiselectable={question.multi || undefined}
          className="-mx-2 flex flex-col"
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
                className="flex w-full cursor-pointer items-start gap-2 rounded-lg bg-transparent px-2 py-[7px] text-left text-ui text-ink hover:bg-hover"
              >
                {question.multi ? (
                  <span
                    aria-hidden
                    className={cn(
                      "mt-1 inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center rounded-sm border border-line-control bg-surface",
                      on && "border-accent bg-accent text-on-ink"
                    )}
                  >
                    {on && <Icon name="check" size="sm" />}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-hover text-ui-meta text-muted",
                      on && "bg-accent text-on-ink"
                    )}
                  >
                    {index + 1}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span>{option.label}</span>
                  {option.recommended && (
                    <span className="ml-1.5 inline-flex items-center rounded-full bg-accent-tint px-2 align-[1px] text-ui-meta text-accent-ink">
                      рекомендую
                    </span>
                  )}
                  {option.subtitle && (
                    <span className="block text-ui-meta font-normal text-subtle">
                      {option.subtitle}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className={cn("flex items-end gap-1.5", filled && "flex-wrap")}>
        <label
          className={cn(
            "flex min-w-0 flex-1 items-start gap-2 py-1.5",
            filled && "basis-full pb-0"
          )}
        >
          <span
            aria-hidden
            className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center text-faint"
          >
            <Icon name="pencil" size="md" />
          </span>
          <textarea
            rows={1}
            value={custom}
            onChange={(event) =>
              setAsks(setQuestionCustom(asks, event.target.value))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" && filled) {
                event.preventDefault();
                event.stopPropagation();
                setAsks(sendQuestionCustom(asks));
              }
            }}
            placeholder="Свой вариант…"
            aria-label="Свой вариант"
            className="min-h-6 min-w-0 flex-1 resize-none border-0 bg-transparent text-ui text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div className={cn("flex gap-1.5", filled && "ml-auto")}>
          <QuietButton onClick={() => setAsks(skipQuestion(asks))}>
            Пропустить
          </QuietButton>
          {question.multi && (
            <FillButton onClick={() => setAsks(submitQuestion(asks))}>
              Ответить
            </FillButton>
          )}
        </div>
      </div>
    </AskSlot>
  );
}

function PagerButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-[var(--icon-md)] cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink disabled:cursor-default disabled:text-faint disabled:hover:bg-transparent [&_svg]:size-[var(--icon-sm)]"
    >
      {children}
    </button>
  );
}

function QuietButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-lg border border-transparent bg-transparent px-3 text-ui-row text-muted hover:bg-hover"
    >
      {children}
    </button>
  );
}

function FillButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-lg border border-transparent bg-ink px-3 text-ui-row font-medium text-on-ink"
    >
      {children}
    </button>
  );
}
