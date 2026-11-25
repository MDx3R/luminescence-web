import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { HomeRecentRow, HomeWaitRow } from "@/features/home/model";

const RECENT_ICON = {
  chat: "chat",
  run: "chat-graph",
  document: "document",
} as const satisfies Record<HomeRecentRow["kind"], IconName>;

/** Вопросы и ошибки одной строкой под полем. Клик открывает тост. */
export function WaitingList({
  items,
  onOpen,
}: {
  items: readonly HomeWaitRow[];
  onOpen: (item: HomeWaitRow) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Ждёт вас"
      className="mt-3 flex flex-col gap-0.5"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onOpen(item)}
          className="group flex h-[var(--row-h)] w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-ui-row hover:bg-hover"
        >
          {item.tone === "waiting" ? (
            <StatusMark label="Ждёт вас">
              <span
                aria-hidden
                className="mx-1 inline-flex size-[7px] shrink-0 rounded-full bg-wait"
              />
            </StatusMark>
          ) : (
            <StatusMark label="Ошибка">
              <Icon name="circle-alert" size="md" className="text-danger" />
            </StatusMark>
          )}
          <span className="min-w-0 shrink truncate text-ink">{item.title}</span>
          <span className="min-w-0 flex-1 truncate text-subtle">
            {item.detail}
          </span>
          <span className="shrink-0 text-muted opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            {item.cta}
          </span>
        </button>
      ))}
    </div>
  );
}

/** Четыре последних запуска, чата или документа. */
export function RecentList({
  items,
  onOpen,
}: {
  items: readonly HomeRecentRow[];
  onOpen: (item: HomeRecentRow) => void;
}) {
  return (
    <section aria-label="Недавнее" className="mt-8">
      <h2 className="mb-1.5 text-ui-meta font-medium text-subtle">Недавнее</h2>
      <div className="-mx-2 flex flex-col gap-px">
        {items.map((item) => {
          const mark = RECENT_ICON[item.kind];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpen(item)}
              className="flex h-[var(--row-h)] w-full min-w-0 cursor-pointer items-center gap-2 rounded-md px-2 text-left text-ui-row text-ink hover:bg-hover"
            >
              <Icon name={mark} size="md" className="shrink-0 text-subtle" />
              <span className="min-w-0 shrink truncate">{item.title}</span>
              {item.mark === "running" && item.markTip && (
                <StatusMark label={item.markTip}>
                  <Icon
                    name="loader-circle"
                    size="md"
                    className="animate-spin-fast text-accent"
                  />
                </StatusMark>
              )}
              {item.mark === "unread" && item.markTip && (
                <StatusMark label={item.markTip}>
                  <span
                    aria-hidden
                    className="inline-flex size-1.5 shrink-0 rounded-full bg-info"
                  />
                </StatusMark>
              )}
              <span className="min-w-2 flex-1" />
              <span className="shrink-0 text-ui-meta whitespace-nowrap text-subtle">
                {item.folderName} · {item.when}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/** Знак статуса внутри строки-кнопки: не вторая кнопка, имя есть у знака. */
function StatusMark({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        delay={0}
        render={
          <span
            role="img"
            aria-label={label}
            className="inline-flex shrink-0 items-center"
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
