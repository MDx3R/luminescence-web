"use client";

import type { ReactNode } from "react";

import { UserMessageBubble } from "@/features/chats/components/user-message";
import {
  FileChips,
  OrchestratorBadge,
} from "@/features/runs/components/run-badges";
import {
  formatCost,
  formatMessageTime,
  formatMinutes,
  formatTokens,
} from "@/features/runs/format";
import type { FeedEvent, RunTotals } from "@/features/runs/model";

type EventOf<Kind extends FeedEvent["kind"]> = Extract<
  FeedEvent,
  { kind: Kind }
>;

/** Сообщение пользователя: файлы, которые он приложил, — под пузырём. */
export function RunUserMessage({
  id,
  event,
}: {
  id: string;
  event: EventOf<"user">;
}) {
  return (
    <div id={id} className="flex flex-col items-end gap-1.5">
      <UserMessageBubble
        message={{ role: "user", id: event.id, text: event.text }}
      />
      <FileChips names={event.files ?? []} className="justify-end" />
    </div>
  );
}

function formatTotals(totals: RunTotals): string {
  return [
    formatMinutes(totals.minutes),
    `${formatTokens(totals.tokens)} токенов`,
    formatCost(totals.costRub),
  ].join(" · ");
}

/**
 * Сообщение оркестратора. У итогового сообщения — файлы и итоги запуска,
 * у переспроса — кнопки ответа (children).
 */
export function OrchestratorMessage({
  id,
  text,
  at,
  files = [],
  totals,
  children,
}: {
  id: string;
  text: string;
  at?: string;
  files?: string[];
  totals?: RunTotals;
  children?: ReactNode;
}) {
  return (
    <div id={id} className="flex gap-2.5">
      <OrchestratorBadge />
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p className="flex items-center gap-2 text-label">
          <span className="font-semibold">Оркестратор</span>
          <span className="text-meta text-subtle-foreground">
            {at ? formatMessageTime(at) : "сейчас"}
          </span>
        </p>
        <p className="text-title leading-[1.6]">{text}</p>
        <FileChips names={files} className="mt-1" />
        {totals && (
          <p className="mt-0.5 text-meta text-subtle-foreground">
            {formatTotals(totals)}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}

/** Короткая строка оркестратора о ходе графа. */
export function OrchestratorLine({ id, text }: { id: string; text: string }) {
  return (
    <p
      id={id}
      className="flex items-center gap-2 pl-[3px] text-label text-muted-foreground"
    >
      <OrchestratorBadge size="xs" />
      <span className="ml-[3px]">{text}</span>
    </p>
  );
}

/** Отметка поперёк ленты: остановка выполнения. */
export function FeedNotice({ id, text }: { id: string; text: string }) {
  return (
    <p
      id={id}
      className="flex items-center gap-2.5 text-label text-subtle-foreground"
    >
      <span aria-hidden className="h-px flex-1 bg-border" />
      <span className="max-w-[80%] text-center">{text}</span>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </p>
  );
}
