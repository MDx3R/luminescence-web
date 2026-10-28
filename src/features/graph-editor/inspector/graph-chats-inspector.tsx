"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { folderQueries } from "@/features/folders/api";
import { ChatStatusIcon } from "@/features/folders/components/chat-status-icon";
import type { ChatStatus } from "@/features/folders/model";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { graphQueries } from "@/features/graphs/api";
import { type GraphChatRow, describeGraphChats } from "@/features/graphs/chats";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

type ChatFilter = "all" | "needs-you";

const SUMMARY_TONE: Record<ChatStatus, string> = {
  running: "text-link",
  unread: "text-link",
  waiting: "text-warning-foreground",
  paused: "text-muted-foreground",
  error: "text-danger-foreground",
};

const PROGRESS_TONE: Record<ChatStatus, string> = {
  running: "bg-accent",
  unread: "bg-unread",
  waiting: "bg-warning",
  paused: "bg-subtle-foreground",
  error: "bg-danger-icon",
};

/** Чаты, начатые с графа: статусы те же, что в дереве папок. */
export function GraphChatsInspector() {
  const graphId = useEditorStore((state) => state.graphId);
  const { data: chats } = useSuspenseQuery(graphQueries.chats(graphId));
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const [filter, setFilter] = useState<ChatFilter>("all");
  const rows = describeGraphChats(chats, tree);
  const needsYou = rows.filter((row) => row.needsYou);
  // Когда ждущих чатов не осталось, фильтр без кнопки сбрасывается сам.
  const active = needsYou.length > 0 ? filter : "all";
  const visible = active === "all" ? rows : needsYou;

  if (rows.length === 0) {
    return (
      <p className="p-4 text-ui text-subtle-foreground">
        С этим графом ещё не начинали чатов. Запустите его в папке.
      </p>
    );
  }
  return (
    <div className="flex flex-col px-2 pt-3 pb-4">
      <div
        role="group"
        aria-label="Какие чаты показать"
        className="flex items-center gap-1 px-2 pb-2.5"
      >
        <FilterChip
          label="Все"
          active={active === "all"}
          onClick={() => setFilter("all")}
        />
        {needsYou.length > 0 && (
          <FilterChip
            label={`Ждут меня · ${needsYou.length}`}
            active={active === "needs-you"}
            onClick={() => setFilter("needs-you")}
          />
        )}
      </div>
      <ul className="flex flex-col">
        {visible.map((row) => (
          <li key={row.chatId}>
            <GraphChatLink row={row} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "cursor-pointer rounded-full border px-[9px] py-[3px] text-label hover:bg-hover",
        active ? "border-input bg-active" : "border-border"
      )}
    >
      {label}
    </button>
  );
}

function GraphChatLink({ row }: { row: GraphChatRow }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Link href={routes.chat(row.chatId)} />}
        className="flex flex-col gap-1 rounded-lg px-2.5 py-[9px] hover:bg-hover"
      >
        <span className="flex w-full items-center gap-1.5">
          {row.status ? (
            <ChatStatusIcon status={row.status} />
          ) : (
            <span className="inline-flex size-4 shrink-0 items-center justify-center">
              <span className="size-[7px] rounded-full bg-input" />
            </span>
          )}
          <span className="min-w-0 flex-1 truncate text-ui font-medium">
            {row.name}
          </span>
        </span>
        <span
          className={cn(
            "pl-[22px] text-meta",
            row.status ? SUMMARY_TONE[row.status] : "text-muted-foreground"
          )}
        >
          {row.summary}
        </span>
        <span className="flex w-full items-center gap-2 pl-[22px]">
          <span
            role="progressbar"
            aria-label="Пройдено графа"
            aria-valuenow={row.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-[3px] w-[60px] shrink-0 overflow-hidden rounded-xs bg-separator"
          >
            <span
              className={cn(
                "block h-full",
                row.status ? PROGRESS_TONE[row.status] : "bg-input"
              )}
              style={{ width: `${row.progress}%` }}
            />
          </span>
          <span className="truncate font-mono text-micro text-subtle-foreground">
            {row.meta}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent align="end">Открыть чат</TooltipContent>
    </Tooltip>
  );
}
