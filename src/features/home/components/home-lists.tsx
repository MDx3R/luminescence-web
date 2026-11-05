import Link from "next/link";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { chatStatusLabel } from "@/features/folders/status";
import {
  HomeChatIcon,
  HomeDocumentIcon,
  HomeErrorIcon,
  HomeRunIcon,
  HomeWorkSpinner,
} from "@/features/home/components/home-icons";
import type { RecentItem, WaitItem } from "@/features/home/model";

const RECENT_ICON = {
  chat: HomeChatIcon,
  run: HomeRunIcon,
  document: HomeDocumentIcon,
} as const;

/** Вопросы и ошибки одной строкой под полем ввода. */
export function WaitingList({ items }: { items: WaitItem[] }) {
  return (
    <div aria-label="Ждёт вас" className="mt-3 flex flex-col gap-0.5">
      {items.map((item) => (
        <Link
          key={item.id}
          href={item.href}
          className="group flex h-8 min-w-0 items-center gap-2 rounded-lg px-2.5 text-body hover:bg-hover"
        >
          <span className="sr-only">{chatStatusLabel(item.tone)}</span>
          {item.tone === "waiting" ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="mx-1 inline-flex size-[7px] shrink-0 rounded-full bg-warning" />
                }
                aria-hidden
              />
              <TooltipContent side="top">Ждёт вас</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger
                render={<span className="inline-flex" />}
                aria-label="Ошибка"
              >
                <HomeErrorIcon className="size-3.5 text-danger-icon" />
              </TooltipTrigger>
              <TooltipContent side="top">Ошибка</TooltipContent>
            </Tooltip>
          )}
          <span className="min-w-0 shrink truncate text-foreground">
            {item.title}
          </span>
          <span className="min-w-0 flex-1 truncate text-subtle-foreground">
            {item.detail}
          </span>
          <span className="shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
            {item.cta}
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Четыре последних чата, запуска или документа. */
export function RecentList({ items }: { items: RecentItem[] }) {
  return (
    <section aria-label="Недавнее" className="mt-8">
      <h2 className="mb-1.5 text-meta font-medium text-subtle-foreground">
        Недавнее
      </h2>
      <div className="-mx-2 flex flex-col gap-px">
        {items.map((item) => {
          const Icon = RECENT_ICON[item.kind];
          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex h-[30px] min-w-0 items-center gap-2 rounded-md px-2 text-body text-foreground hover:bg-hover"
            >
              <Icon className="size-3.5 shrink-0 text-subtle-foreground" />
              <span
                className={
                  item.mark === "unread"
                    ? "min-w-0 shrink truncate font-semibold"
                    : "min-w-0 shrink truncate"
                }
              >
                {item.title}
              </span>
              {item.mark === "running" && (
                <Tooltip>
                  <TooltipTrigger
                    render={<span className="inline-flex" />}
                    aria-label={item.markTip ?? "Работает"}
                  >
                    <HomeWorkSpinner />
                  </TooltipTrigger>
                  {item.markTip && (
                    <TooltipContent side="top">{item.markTip}</TooltipContent>
                  )}
                </Tooltip>
              )}
              {item.mark === "unread" && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span className="inline-flex size-[7px] shrink-0 rounded-full bg-unread" />
                    }
                    aria-label={item.markTip ?? "Новый ответ"}
                  />
                  {item.markTip && (
                    <TooltipContent side="top">{item.markTip}</TooltipContent>
                  )}
                </Tooltip>
              )}
              <span className="min-w-2 flex-1" />
              <span className="shrink-0 text-label whitespace-nowrap text-subtle-foreground">
                {item.folderName} · {item.when}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
