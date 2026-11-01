"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { ListFilter } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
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
import {
  describeGraphChats,
  EMPTY_CHAT_FILTER,
  filterGraphChats,
  type GraphChatFilter,
  type GraphChatPeriod,
  type GraphChatRow,
  isChatFilterActive,
  isGraphChatPeriod,
  NO_FOLDER,
} from "@/features/graphs/chats";
import { getNow } from "@/lib/clock";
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
  const [menuFilter, setMenuFilter] = useState(EMPTY_CHAT_FILTER);
  const rows = describeGraphChats(chats, tree);
  const filtered = filterGraphChats(rows, menuFilter, getNow());
  const needsYou = filtered.filter((row) => row.needsYou);
  // Когда ждущих чатов не осталось, фильтр без кнопки сбрасывается сам.
  const active = needsYou.length > 0 ? filter : "all";
  const visible = active === "all" ? filtered : needsYou;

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
        <div className="flex-1" />
        <ChatFilterMenu
          rows={rows}
          filter={menuFilter}
          onFilterChange={setMenuFilter}
        />
      </div>
      {visible.length === 0 ? (
        <p className="px-2.5 py-2 text-ui text-subtle-foreground">
          Под фильтр не подходит ни один чат
        </p>
      ) : (
        <ul className="flex flex-col">
          {visible.map((row) => (
            <li key={row.chatId}>
              <GraphChatLink row={row} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const ANY = "any";

const PERIOD_OPTIONS = [
  { value: "all", label: "За всё время" },
  { value: "week", label: "За неделю" },
  { value: "month", label: "За месяц" },
] as const satisfies readonly { value: GraphChatPeriod; label: string }[];

/** Фильтр по версии, папке и давности; при выбранном кнопка подсвечена. */
function ChatFilterMenu({
  rows,
  filter,
  onFilterChange,
}: {
  rows: GraphChatRow[];
  filter: GraphChatFilter;
  onFilterChange: (filter: GraphChatFilter) => void;
}) {
  const versions = [...new Set(rows.map((row) => row.version))].sort(
    (a, b) => b - a
  );
  const folders = [
    ...new Map(
      rows.map((row) => [
        row.folder?.id ?? NO_FOLDER,
        row.folder?.name ?? "Без папки",
      ])
    ),
  ];
  const update = (patch: Partial<GraphChatFilter>) =>
    onFilterChange({ ...filter, ...patch });
  const active = isChatFilterActive(filter);

  return (
    <Menu>
      <IconButton
        size="action"
        label="Фильтр: версия, папка, период"
        tooltipAlign="end"
        active={active}
        render={<MenuTrigger />}
      >
        <ListFilter />
      </IconButton>
      <MenuContent
        aria-label="Фильтр чатов"
        align="end"
        sideOffset={4}
        className="w-56 p-1"
      >
        <MenuGroup>
          <MenuGroupLabel>Версия</MenuGroupLabel>
          <MenuRadioGroup
            value={filter.version === null ? ANY : String(filter.version)}
            onValueChange={(value) =>
              update({ version: value === ANY ? null : Number(value) })
            }
          >
            <MenuRadioItem value={ANY}>Любая</MenuRadioItem>
            {versions.map((version) => (
              <MenuRadioItem key={version} value={String(version)}>
                v{version}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Папка</MenuGroupLabel>
          <MenuRadioGroup
            value={filter.folder ?? ANY}
            onValueChange={(value) =>
              update({ folder: value === ANY ? null : String(value) })
            }
          >
            <MenuRadioItem value={ANY}>Любая</MenuRadioItem>
            {folders.map(([id, name]) => (
              <MenuRadioItem key={id} value={id}>
                {name}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuGroup>
          <MenuGroupLabel>Период</MenuGroupLabel>
          <MenuRadioGroup
            value={filter.period}
            onValueChange={(value) => {
              if (isGraphChatPeriod(value)) update({ period: value });
            }}
          >
            {PERIOD_OPTIONS.map((option) => (
              <MenuRadioItem key={option.value} value={option.value}>
                {option.label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
        {active && (
          <>
            <MenuSeparator />
            <MenuItem onClick={() => onFilterChange(EMPTY_CHAT_FILTER)}>
              Сбросить фильтр
            </MenuItem>
          </>
        )}
      </MenuContent>
    </Menu>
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
