"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/** Чип @агента внутри поля комментария. */
export function CommentAgentChip({ name }: { name: string }) {
  return (
    <span className="inline-flex h-6 max-w-full items-center overflow-hidden rounded-pill bg-accent-tint px-2 align-top text-[16px] leading-none font-medium text-ellipsis whitespace-nowrap text-accent-ink">
      @{name}
    </span>
  );
}

/** Карточка ввода комментария к фрагменту. */
export function CommentComposeCard({
  children,
  note = false,
  sendLabel = "Отправить агенту · Enter",
  onSend,
  className,
}: {
  children: ReactNode;
  note?: boolean;
  sendLabel?: string;
  onSend?: () => void;
  className?: string;
}) {
  return (
    <div
      role="dialog"
      aria-label={note ? "Заметка к фрагменту" : "Комментарий к фрагменту"}
      className={cn(
        "w-full rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="px-4 pt-3 pb-1">
        <p className="m-0 min-h-[48px] text-[16px] leading-[1.5] text-ink">
          {children}
        </p>
      </div>
      <div className="flex items-center justify-end px-2 pt-1 pb-2">
        <button
          type="button"
          aria-label={sendLabel}
          onClick={onSend}
          className={cn(
            "inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 p-0 text-on-ink",
            note ? "bg-muted" : "bg-ink"
          )}
        >
          <Icon name="send" size="md" />
        </button>
      </div>
    </div>
  );
}

/** Подсвеченный фрагмент текста с заметкой. */
export function CommentHighlight({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "m-0 mb-2 w-full text-[16px] leading-[1.6] text-ink",
        className
      )}
    >
      <span className="border-b-2 border-note-line bg-note-tint">
        {children}
      </span>
    </p>
  );
}

export type CommentThreadEntry = {
  id: string;
  initial: string;
  author: string;
  when: string;
  isAgent?: boolean;
  mention?: string;
  text: string;
};

/** Тред комментариев к фрагменту с полем ответа. */
export function CommentThreadCard({
  messages,
  replyPlaceholder = "Ответить…",
  onReply,
  className,
}: {
  messages: readonly CommentThreadEntry[];
  replyPlaceholder?: string;
  onReply?: () => void;
  className?: string;
}) {
  return (
    <div
      role="dialog"
      aria-label="Комментарии к фрагменту"
      className={cn(
        "flex w-full flex-col rounded-lg border border-line-strong bg-surface pt-4 shadow-pop",
        className
      )}
    >
      {messages.map((message) => (
        <div
          key={message.id}
          className="flex flex-col items-start gap-[9px] px-4 pb-[18px]"
        >
          <div className="flex items-center text-[14px] leading-[1.4]">
            <span
              aria-hidden
              className={cn(
                "mr-2 inline-flex size-5 shrink-0 items-center justify-center rounded-sm text-[10.5px] font-semibold",
                message.isAgent
                  ? "bg-amber-tint text-amber"
                  : "bg-hover text-ink"
              )}
            >
              {message.initial}
            </span>
            <b className="font-semibold text-ink">{message.author}</b>
            <span className="ml-1 text-[12px] leading-[1.35] font-normal text-faint">
              {message.when}
            </span>
          </div>
          <p className="m-0 text-[16px] leading-[1.5] text-ink">
            {message.mention && (
              <>
                <span className="font-medium text-accent-ink">
                  @{message.mention}
                </span>{" "}
              </>
            )}
            {message.text}
          </p>
        </div>
      ))}
      <div className="flex items-center gap-2 border-t border-fill py-2 pr-2 pl-4">
        <span className="min-w-0 flex-1 text-[16px] leading-[1.5] text-faint">
          {replyPlaceholder}
        </span>
        <button
          type="button"
          aria-label="Ответить · Enter"
          onClick={onReply}
          className="inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
        >
          <Icon name="send" size="md" />
        </button>
      </div>
    </div>
  );
}

/** Пилюля предложенной правки агента над текстом. */
export function SuggestedEditPill({
  tileInitial,
  agentName,
  onThread,
  onRetry,
  onAccept,
  onReject,
  className,
}: {
  tileInitial: string;
  agentName: string;
  onThread?: () => void;
  onRetry?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  className?: string;
}) {
  return (
    <div
      role="toolbar"
      aria-label="Предложенная правка"
      className={cn(
        "mb-2 flex w-max max-w-full flex-wrap items-center gap-0.5 rounded-pill border border-line-strong bg-surface p-1 text-[14px] shadow-pop",
        className
      )}
    >
      <button
        type="button"
        aria-label={`Тред с ${agentName}`}
        onClick={onThread}
        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-pill border-0 bg-transparent pr-2.5 pl-[5px] font-medium text-ink"
      >
        <span
          aria-hidden
          className="inline-flex size-5 items-center justify-center rounded-sm bg-amber-tint text-[11px] font-semibold text-amber"
        >
          {tileInitial}
        </span>
        {agentName}
      </button>
      <i aria-hidden className="mx-0.5 h-[18px] w-px bg-hover not-italic" />
      <button
        type="button"
        aria-label="Другой вариант"
        onClick={onRetry}
        className="inline-flex size-[30px] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-muted"
      >
        <Icon name="rotate-cw" size="md" />
      </button>
      <button
        type="button"
        aria-label="Принять"
        onClick={onAccept}
        className="inline-flex size-[30px] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-success"
      >
        <Icon name="check" size="md" />
      </button>
      <button
        type="button"
        aria-label="Отклонить"
        onClick={onReject}
        className="inline-flex size-[30px] cursor-pointer items-center justify-center rounded-pill border-0 bg-transparent p-0 text-diff-del"
      >
        <Icon name="close" size="md" />
      </button>
    </div>
  );
}
