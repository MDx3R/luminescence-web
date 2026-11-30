"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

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

export type AskOption = {
  label: string;
  recommended?: boolean;
  subtitle?: string;
};

export type AskViewProps = {
  prompt: string;
  options: readonly AskOption[];
  multi?: boolean;
  selectedIndices?: readonly number[];
  custom: string;
  onCustomChange: (value: string) => void;
  onSelectOption: (index: number) => void;
  onSkip: () => void;
  onSubmit?: () => void;
  step?: number;
  total?: number;
  canPrev?: boolean;
  canNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  className?: string;
};

/** Карточка вопроса агента (презентационный компонент). */
export function AskView({
  prompt,
  options,
  multi = false,
  selectedIndices = [],
  custom,
  onCustomChange,
  onSelectOption,
  onSkip,
  onSubmit,
  step = 0,
  total = 1,
  canPrev = false,
  canNext = false,
  onPrev,
  onNext,
  className,
}: AskViewProps) {
  const filled = custom.trim() !== "";
  const many = total > 1;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [custom]);

  return (
    <div
      className={cn(
        "rounded-[var(--radius-xl)] border border-line-control bg-surface p-4 text-ink shadow-hairline",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-[var(--space-2-5)]">
          <span
            aria-hidden
            className="ml-[7px] size-1.5 shrink-0 rounded-pill bg-wait"
          />
          <span className="text-[12px] leading-[1.35] text-subtle">
            Вопрос агента
          </span>
        </span>
        <span className="flex-1" />
        {many && (
          <>
            <PagerButton
              label="Предыдущий вопрос"
              disabled={!canPrev}
              onClick={() => onPrev?.()}
            >
              <Icon name="chevron-left" size="sm" />
            </PagerButton>
            <span className="text-[12px] leading-[1.35] text-subtle">
              {step + 1} из {total}
            </span>
            <PagerButton
              label="Следующий вопрос"
              disabled={!canNext}
              onClick={() => onNext?.()}
            >
              <Icon name="chevron-right" size="sm" />
            </PagerButton>
          </>
        )}
      </div>
      <div className="mt-3">
        <div className="pb-2 text-[16px] leading-[1.5] font-medium">
          {prompt}
        </div>
        <div
          role="listbox"
          aria-label={prompt}
          aria-multiselectable={multi || undefined}
          className="-mx-2 flex flex-col"
        >
          {options.map((option, index) => {
            const on = selectedIndices.includes(index);
            return (
              <button
                key={option.label}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => onSelectOption(index)}
                className="flex w-full cursor-pointer items-start gap-2 rounded-md bg-transparent px-2 py-[7px] text-left text-[16px] leading-[1.5] text-ink hover:bg-hover"
              >
                {multi ? (
                  <span
                    aria-hidden
                    className={cn(
                      "mx-0.5 mt-1 inline-flex size-[var(--icon-md)] shrink-0 items-center justify-center rounded-xs border border-line-control bg-surface text-transparent",
                      on && "border-accent bg-accent text-on-ink"
                    )}
                  >
                    {on && <Icon name="check" size="xs" />}
                  </span>
                ) : (
                  <span
                    className={cn(
                      "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-pill bg-hover text-[12px] font-medium text-muted",
                      on && "bg-accent text-on-ink"
                    )}
                  >
                    {index + 1}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span>{option.label}</span>
                  {option.recommended && (
                    <span className="ml-1.5 inline-flex h-[var(--icon-lg)] items-center rounded-pill bg-accent-tint px-2 align-[1px] text-[12px] font-medium text-accent-ink">
                      рекомендую
                    </span>
                  )}
                  {option.subtitle && (
                    <span className="block text-[12px] leading-[1.35] font-normal text-subtle">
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
            ref={textareaRef}
            rows={1}
            value={custom}
            onChange={(event) => onCustomChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filled) {
                event.preventDefault();
                event.stopPropagation();
                onSubmit?.();
              }
            }}
            placeholder="Свой вариант…"
            aria-label="Свой вариант"
            className="min-w-0 flex-1 resize-none overflow-hidden border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div className={cn("flex shrink-0 items-start gap-1.5", filled && "ml-auto")}>
          <QuietButton onClick={onSkip}>Пропустить</QuietButton>
          {multi && (
            <FillButton onClick={() => onSubmit?.()}>Ответить</FillButton>
          )}
        </div>
      </div>
    </div>
  );
}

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
  const custom = asks.custom[question.id] ?? "";
  const picks = asks.picks[question.id] ?? [];
  const saved = asks.answers[question.id];
  const filled = custom.trim() !== "";
  const canNext =
    asks.questionAt < asks.questions.length - 1 && saved !== undefined;

  const selectedIndices = question.multi
    ? picks
    : question.options
        .map((option, index) => (saved === option.label ? index : -1))
        .filter((index) => index !== -1);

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
      <AskView
        prompt={question.prompt}
        options={question.options}
        multi={question.multi}
        selectedIndices={selectedIndices}
        custom={custom}
        onCustomChange={(value) => setAsks(setQuestionCustom(asks, value))}
        onSelectOption={(index) => setAsks(pickQuestionOption(asks, index))}
        onSkip={() => setAsks(skipQuestion(asks))}
        onSubmit={() => {
          if (filled && !question.multi) {
            setAsks(sendQuestionCustom(asks));
          } else {
            setAsks(submitQuestion(asks));
          }
        }}
        step={asks.questionAt}
        total={asks.questions.length}
        canPrev={asks.questionAt > 0}
        canNext={canNext}
        onPrev={() => setAsks(showQuestion(asks, asks.questionAt - 1))}
        onNext={() => setAsks(showQuestion(asks, asks.questionAt + 1))}
      />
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
      className="inline-flex size-[var(--icon-md)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink disabled:cursor-default disabled:text-faint disabled:hover:bg-transparent [&_svg]:size-[var(--icon-sm)]"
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
      className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-md border border-transparent bg-transparent px-3 text-ui-row text-muted hover:bg-hover"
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
      className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-md border border-transparent bg-ink px-3 text-ui-row font-medium text-on-ink"
    >
      {children}
    </button>
  );
}
