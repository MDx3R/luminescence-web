"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

export type FolderChatPanelProps = {
  title: string;
  leadInitial: string;
  participantInitial?: string;
  draft?: string;
  onDraftChange?: (value: string) => void;
  onBack?: () => void;
  onExpand?: () => void;
  onClose?: () => void;
  onSend?: () => void;
  sourcesLabel?: string;
  modelLabel?: string;
  children: ReactNode;
  className?: string;
};

/** Боковая панель чата папки: шапка, лента сообщений и композер. */
export function FolderChatPanel({
  title,
  leadInitial,
  participantInitial,
  draft = "",
  onDraftChange,
  onBack,
  onExpand,
  onClose,
  onSend,
  sourcesLabel = "Все источники",
  modelLabel = "Sonnet 5.5",
  children,
  className,
}: FolderChatPanelProps) {
  return (
    <aside
      aria-label="Чат папки"
      className={cn(
        "flex h-[600px] w-[var(--chat-panel-w)] flex-col overflow-hidden rounded-lg border border-line bg-bg",
        className
      )}
    >
      <header className="flex h-[var(--rail-w)] shrink-0 items-center gap-1 border-b border-hover px-2.5">
        <button
          type="button"
          className="inline-flex h-[var(--control-sm)] max-w-[190px] min-w-0 cursor-pointer items-center gap-1.5 rounded-sm border-0 bg-transparent px-2 text-[14px] leading-[1.4] font-medium text-ink"
        >
          <Icon name="chat" size="md" className="shrink-0 text-muted" />
          <span className="min-w-0 truncate">{title}</span>
          <Icon name="chevron-down" size="sm" className="shrink-0 text-subtle" />
        </button>
        <button
          type="button"
          aria-label="Предыдущий чат"
          onClick={onBack}
          className="inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="arrow-right-left" size="md" />
        </button>
        <div className="flex-1" />
        <button
          type="button"
          aria-label="Участники чата"
          className="inline-flex cursor-pointer items-center rounded-sm border-0 bg-transparent p-0.5"
        >
          <span
            aria-hidden
            className="relative z-[2] inline-flex size-[22px] items-center justify-center rounded-sm bg-accent-tint text-[11px] font-semibold text-accent shadow-[0_0_0_2px_var(--bg)]"
          >
            {leadInitial}
          </span>
          {participantInitial && (
            <span
              aria-hidden
              className="relative z-[1] -ml-1 inline-flex size-5 items-center justify-center rounded-sm bg-amber-tint text-[10.5px] font-semibold text-amber shadow-[0_0_0_2px_var(--bg)]"
            >
              {participantInitial}
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label="Развернуть чат"
          onClick={onExpand}
          className="inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="maximize-2" size="md" />
        </button>
        <button
          type="button"
          aria-label="Закрыть панель"
          onClick={onClose}
          className="inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="panel-right" size="md" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3.5 py-4">
        {children}
      </div>

      <div className="px-3 pb-3">
        <div className="rounded-[var(--radius-xl)] border border-line-control bg-surface shadow-hairline">
          <div className="px-3 pt-2.5 pb-1">
            <textarea
              rows={2}
              value={draft}
              onChange={(event) => onDraftChange?.(event.target.value)}
              placeholder="Спросить или позвать @агента…"
              aria-label="Сообщение в чат папки"
              className="w-full resize-none border-0 bg-transparent p-0 text-[14px] leading-[1.5] text-ink outline-none placeholder:text-faint"
            />
          </div>
          <div className="flex items-center gap-1 px-2 pt-1 pb-2">
            <button
              type="button"
              aria-label="Прикрепить"
              className="inline-flex size-[var(--control-sm)] shrink-0 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted"
            >
              <Icon name="paperclip" size="md" />
            </button>
            <button
              type="button"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent px-2 text-[12px] leading-[1.35] text-ink"
            >
              <Icon name="sources" size="md" className="size-3.5 text-cite" />
              {sourcesLabel}
            </button>
            <div className="flex-1" />
            <button
              type="button"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-pill border-0 bg-transparent px-2 text-[12px] leading-[1.35] font-medium text-accent-ink"
            >
              {modelLabel}
              <Icon name="chevron-down" size="sm" className="text-subtle" />
            </button>
            <button
              type="button"
              aria-label="Отправить"
              onClick={onSend}
              className="inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink"
            >
              <Icon name="send" size="md" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
