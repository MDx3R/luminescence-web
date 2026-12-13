"use client";

import { Fragment, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { StatusIndicator } from "@/shared/ui/status-indicator";

export interface CommentMessageConfig {
  avatar?: ReactNode;
  author: string;
  time?: string;
  mention?: string;
  text: string;
  working?: boolean;
}

export interface CommentAgentConfig {
  name: string;
  tile?: ReactNode;
  task?: string;
}

export interface CommentProps {
  mode?: "compose" | "thread";
  ariaLabel?: string;
  "aria-label"?: string;
  quote?: string;
  status?: "idle" | "working";
  agent?: CommentAgentConfig;
  statusText?: string;
  onResolve?: () => void;
  onMore?: () => void;
  moreRepliesLabel?: string;
  onShowMoreReplies?: () => void;
  mention?: string;
  value?: string;
  onChange?: (value: string) => void;
  onKeyDown?: (
    event: KeyboardEvent<HTMLTextAreaElement | HTMLInputElement>
  ) => void;
  placeholder?: string;
  multiline?: boolean;
  isNote?: boolean;
  sendTip?: string;
  onSend?: () => void;
  messages?: readonly CommentMessageConfig[];
  replyValue?: string;
  onReplyChange?: (value: string) => void;
  onReplySubmit?: () => void;
  onReplyClick?: () => void;
  className?: string;
}

const SEND_BUTTON_CLASS =
  "rounded-pill bg-ink text-on-ink hover:not-disabled:bg-ink-body hover:not-disabled:text-on-ink disabled:bg-fill disabled:text-faint disabled:opacity-100";

/** Карточка заметки, упоминания агента или ветки комментариев к фрагменту документа. */
export function Comment({
  mode = "compose",
  ariaLabel,
  "aria-label": ariaLabelProp,
  quote,
  status = "idle",
  agent,
  statusText,
  onResolve,
  onMore,
  moreRepliesLabel,
  onShowMoreReplies,
  mention,
  value = "",
  onChange,
  onKeyDown,
  placeholder = "Комментарий или @агент…",
  multiline = false,
  sendTip,
  onSend,
  messages,
  replyValue = "",
  onReplyChange,
  onReplySubmit,
  onReplyClick,
  className,
}: CommentProps) {
  const resolvedLabel =
    ariaLabel ??
    ariaLabelProp ??
    (mode === "thread" ? "Комментарий" : "Новый комментарий");

  const quoteEl = quote ? (
    <div className="flex items-stretch gap-[var(--space-2-5)] px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-2)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
      <span
        aria-hidden="true"
        className="w-[var(--gutter-w)] flex-none rounded-pill bg-line-strong"
      />
      <span className="line-clamp-2 min-w-0 flex-1">{quote}</span>
    </div>
  ) : null;

  const workingMsgEl =
    status === "working" ? (
      <div
        role="status"
        className="flex flex-col items-start gap-[var(--space-1-5)] px-[var(--space-4)] pt-0 pb-[var(--space-3)]"
      >
        <div className="flex w-full items-center gap-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-ui)]">
          {agent?.tile ?? null}
          <strong className="font-semibold text-ink">
            {agent?.name ?? "Агент"}
          </strong>
          <StatusIndicator status="working" decorative />
        </div>
        <p className="m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-subtle">
          {statusText ?? agent?.task ?? "Работает…"}
        </p>
      </div>
    ) : null;

  if (mode === "thread") {
    const hasReply = Boolean(replyValue.trim());

    return (
      <div
        role="dialog"
        aria-label={resolvedLabel}
        className={cn(
          "box-border flex w-[min(100%,var(--comment-w))] flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
          className
        )}
      >
        {quoteEl}
        {(messages ?? []).map((msg, idx) => {
          const isFirst = idx === 0;
          const headActs =
            isFirst && (onResolve || onMore) ? (
              <span className="ml-auto inline-flex flex-none items-center gap-[var(--space-0-5)]">
                {onResolve ? (
                  <IconButton
                    size="sm"
                    label="Отметить решённым"
                    tooltip={false}
                    onClick={onResolve}
                  >
                    <Icon name="check" size="sm" />
                  </IconButton>
                ) : null}
                {onMore ? (
                  <IconButton
                    size="sm"
                    label="Ещё"
                    tooltip={false}
                    onClick={onMore}
                  >
                    <Icon name="ellipsis" size="sm" />
                  </IconButton>
                ) : null}
              </span>
            ) : null;

          const hasMoreAfter = isFirst && Boolean(moreRepliesLabel);

          return (
            <Fragment key={`${msg.author}-${idx}`}>
              <div
                role={msg.working ? "status" : undefined}
                className={cn(
                  "flex flex-col items-start gap-[var(--space-1-5)] px-[var(--space-4)] pb-[var(--space-3)]",
                  isFirst && !quote && "pt-[var(--space-4)]",
                  isFirst && quote && "pt-[var(--space-2)]",
                  hasMoreAfter && "pb-[var(--space-2)]"
                )}
              >
                <div className="flex w-full items-center gap-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-ui)]">
                  {msg.avatar ?? null}
                  <strong className="font-semibold text-ink">
                    {msg.author}
                  </strong>
                  {msg.working ? (
                    <StatusIndicator status="working" decorative />
                  ) : msg.time ? (
                    <time className="text-[length:var(--text-xs)] text-faint">
                      {msg.time}
                    </time>
                  ) : null}
                  {headActs}
                </div>
                <p
                  className={cn(
                    "m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)]",
                    msg.working ? "text-subtle" : "text-ink"
                  )}
                >
                  {msg.mention ? (
                    <Chip variant="mention" className="inline-flex">
                      {msg.mention}
                    </Chip>
                  ) : null}
                  {msg.mention ? " " : null}
                  {msg.text}
                </p>
              </div>
              {hasMoreAfter ? (
                <button
                  type="button"
                  onClick={onShowMoreReplies}
                  className="mx-[var(--space-4)] mt-0 mb-[var(--space-2)] cursor-pointer self-start border-0 bg-transparent px-0 py-[var(--space-0-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle hover:text-ink"
                >
                  {moreRepliesLabel}
                </button>
              ) : null}
            </Fragment>
          );
        })}

        {workingMsgEl}

        {onReplyClick ? (
          <button
            type="button"
            onClick={onReplyClick}
            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] border-0 border-t border-line bg-surface py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-4)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle"
          >
            Ответить…
          </button>
        ) : (
          <div className="flex items-center gap-[var(--space-2)] border-t border-line bg-surface py-[var(--space-2)] pr-[var(--space-2)] pl-[var(--space-4)]">
            <textarea
              rows={1}
              value={replyValue}
              placeholder="Ответить…"
              aria-label="Ответить"
              onChange={
                onReplyChange
                  ? (event) => onReplyChange(event.target.value)
                  : undefined
              }
              readOnly={!onReplyChange}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && onReplySubmit) {
                  event.preventDefault();
                  onReplySubmit();
                }
              }}
              className="m-0 block w-full min-w-0 flex-auto resize-none border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words text-ink outline-none placeholder:text-faint"
            />
            <IconButton
              label={sendTip ?? "Ответить · Enter"}
              tooltip={false}
              disabled={!hasReply}
              onClick={onReplySubmit}
              className={SEND_BUTTON_CLASS}
            >
              <Icon name="send" size="md" />
            </IconButton>
          </div>
        )}
      </div>
    );
  }

  const hasInput = Boolean(mention || value.trim());
  const inputEl =
    mention && !onChange ? (
      <div className="m-0 block min-h-[var(--space-8)] w-full min-w-0 border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words text-ink">
        <Chip
          variant="mention"
          className="inline-flex max-w-full overflow-hidden align-top text-ellipsis"
        >
          {mention}
        </Chip>{" "}
        {value}
      </div>
    ) : multiline ? (
      <textarea
        rows={2}
        value={value}
        placeholder={placeholder}
        aria-label={resolvedLabel}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        readOnly={!onChange}
        onKeyDown={onKeyDown}
        className="m-0 block min-h-[var(--space-8)] w-full min-w-0 resize-none border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words text-ink outline-none placeholder:text-faint"
      />
    ) : (
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={resolvedLabel}
        onChange={
          onChange ? (event) => onChange(event.target.value) : undefined
        }
        readOnly={!onChange}
        onKeyDown={onKeyDown}
        className="m-0 block min-h-[var(--space-8)] w-full min-w-0 border-0 bg-transparent p-0 font-[inherit] text-[length:var(--text-sm)] leading-[var(--leading-normal)] break-words text-ink outline-none placeholder:text-faint"
      />
    );

  return (
    <div
      role="dialog"
      aria-label={resolvedLabel}
      className={cn(
        "box-border w-[min(100%,var(--comment-w))] overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop",
        className
      )}
    >
      <div className="min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
        {mention && onChange ? (
          <Chip variant="mention" className="inline-flex">
            {mention}
          </Chip>
        ) : null}
        {inputEl}
      </div>
      <div className="flex items-center justify-end px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
        <IconButton
          label={sendTip ?? "Отправить"}
          tooltip={false}
          disabled={!hasInput}
          onClick={onSend}
          className={SEND_BUTTON_CLASS}
        >
          <Icon name="send" size="md" />
        </IconButton>
      </div>
    </div>
  );
}

export interface CommentPinProps {
  count?: number;
  tile?: ReactNode;
  status?: "idle" | "working" | "unread";
  active?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
  className?: string;
}

/** Монохромный пин комментария на полях документа (97e716f). */
export function CommentPin({
  count,
  tile,
  status = "idle",
  active = false,
  ariaLabel = "Комментарии",
  onClick,
  className,
}: CommentPinProps) {
  const statusNode =
    status === "working" ? (
      <StatusIndicator status="working" decorative />
    ) : status === "unread" ? (
      <StatusIndicator status="dot-unread" decorative />
    ) : null;

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active ? true : undefined}
      onClick={onClick}
      className={cn(
        "flex h-[var(--seg-h)] cursor-pointer items-center justify-center gap-[var(--space-1-5)] rounded-pill border border-line bg-surface pr-[var(--space-2)] pl-[var(--space-1-5)] font-sans text-[length:var(--text-xs)] leading-none font-medium text-muted tabular-nums transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:border-line-strong hover:bg-hover hover:text-ink",
        active && "border-line-strong bg-selected text-ink",
        className
      )}
    >
      <span className="inline-flex size-[var(--tile-18)] flex-none items-center justify-center">
        {tile ?? <Icon name="comment" size="md" />}
      </span>
      {count !== undefined ? <span>{count}</span> : null}
      {statusNode}
    </button>
  );
}
