"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

import { RenameField } from "@/components/sidebar/rename-field";
import { sidebarRowClassName } from "@/components/sidebar/sidebar-panel";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { agentQueries, useAgentCommands } from "@/features/agents/api";
import {
  agentsInFolder,
  filterMineAgents,
  groupByCategory,
  hasLibraryUpdate,
} from "@/features/agents/catalog";
import { AgentMark, LibraryOriginIcon } from "@/features/agents/glyphs";
import {
  ArrowLeftIcon,
  ChatPlusIcon,
  ChevronDownTightIcon,
  CopyMenuIcon,
  FilterAllIcon,
  FilterOwnIcon,
  PencilIcon,
  PersonSaveIcon,
  PlusIcon,
  PlusSmallIcon,
  RowDotsIcon,
  SearchIcon,
  StatusGlobeIcon,
  TrashMenuIcon,
} from "@/features/agents/icons";
import {
  AGENT_FILTERS,
  type Agent,
  type AgentFilter,
  placementFolderName,
} from "@/features/agents/model";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";

export function AgentsSidebar() {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const [filter, setFilter] = useState<AgentFilter>("all");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const mineId = useAgentUiStore((state) => state.mineId);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const visible = filterMineAgents(agents, filter, searching ? query : "");
  const groups = groupByCategory(visible);
  const folderOnly = agents.filter(
    (agent) => !agent.inMine && agent.folderIds.length > 0
  );

  return (
    <aside
      aria-label="Мои агенты"
      className="flex h-full min-w-0 flex-col bg-[#faf9f5]"
    >
      <header className="flex h-12 shrink-0 items-center gap-0.5 pr-2 pl-4">
        {searching ? (
          <div className="flex h-[34px] min-w-0 flex-1 items-center gap-0.5 rounded-lg border border-border-strong bg-surface pr-2 pl-0.5">
            <IconButton
              label="Закрыть поиск"
              size="sm"
              onClick={() => {
                setSearching(false);
                setQuery("");
              }}
            >
              <ArrowLeftIcon />
            </IconButton>
            <input
              autoFocus
              aria-label="Поиск агента"
              value={query}
              placeholder="Имя или роль"
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-subtle-foreground"
            />
          </div>
        ) : (
          <>
            <h2 className="flex-1 truncate text-body font-semibold">
              Мои агенты
            </h2>
            <IconButton
              label="Найти агента"
              className="[&_svg]:size-[18px]"
              onClick={() => setSearching(true)}
            >
              <SearchIcon />
            </IconButton>
            <AddMenu
              folderAgents={folderOnly}
              onCreate={() => openCreate({ scope: "mine" })}
            />
          </>
        )}
      </header>
      <div className="px-2 pt-1 pb-1.5">
        <div
          role="tablist"
          aria-label="Кто сделал агента"
          className="flex h-[30px] w-full flex-nowrap items-center gap-0.5 rounded-lg bg-separator p-0.5"
        >
          {AGENT_FILTERS.map((item) => (
            <Tooltip key={item.value}>
              <TooltipTrigger
                type="button"
                role="tab"
                aria-label={item.label}
                aria-selected={filter === item.value}
                onClick={() => setFilter(item.value)}
                className={cn(
                  "inline-flex h-[26px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-md px-1.5",
                  filter === item.value
                    ? "bg-surface text-foreground shadow-[0_1px_2px_rgb(31_30_29/0.1)]"
                    : "text-muted-foreground hover:bg-hover"
                )}
              >
                <FilterGlyph filter={item.value} />
              </TooltipTrigger>
              <TooltipContent>{item.label}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-2.5 pb-2">
        {groups.length === 0 && (
          <p className="px-2 py-2 text-label text-subtle-foreground">
            Ничего не нашлось
          </p>
        )}
        {groups.map((group) => {
          const open = !collapsed.has(group.category);
          return (
            <section key={group.category} className="mb-4">
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setCollapsed((current) => {
                    const next = new Set(current);
                    if (next.has(group.category)) next.delete(group.category);
                    else next.add(group.category);
                    return next;
                  })
                }
                className="ml-2 flex cursor-pointer items-center gap-1 py-0 text-left text-meta font-medium text-subtle-foreground"
              >
                <ChevronDownTightIcon className={cn(!open && "-rotate-90")} />
                {group.category}
              </button>
              {open &&
                group.agents.map((agent) => (
                  <MineRow
                    key={agent.id}
                    agent={agent}
                    current={agent.id === mineId}
                    onOpen={() => selectMine(agent.id)}
                  />
                ))}
            </section>
          );
        })}
      </div>
      <div className="border-t border-hover p-2">
        <Link
          href={routes.library}
          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-label text-muted-foreground hover:bg-hover"
        >
          <LibraryOriginIcon className="size-4" strokeWidth={1.95} />
          Библиотека агентов
        </Link>
      </div>
    </aside>
  );
}

function FilterGlyph({ filter }: { filter: AgentFilter }) {
  if (filter === "own") return <FilterOwnIcon />;
  if (filter === "library") {
    return <LibraryOriginIcon size={14} strokeWidth={1.75} />;
  }
  return <FilterAllIcon />;
}

function AddMenu({
  folderAgents,
  onCreate,
}: {
  folderAgents: Agent[];
  onCreate: () => void;
}) {
  const commands = useAgentCommands();
  return (
    <Menu>
      <IconButton
        label="Добавить агента"
        aria-haspopup="menu"
        className="[&_svg]:size-[18px]"
        render={<MenuTrigger />}
      >
        <PlusIcon />
      </IconButton>
      <MenuContent aria-label="Добавить агента" align="end">
        <MenuItem onClick={onCreate}>
          <PlusSmallIcon className="text-muted-foreground" />
          Новый агент
        </MenuItem>
        <MenuLinkItem href={routes.library}>
          <LibraryOriginIcon
            className="size-4 text-muted-foreground"
            strokeWidth={1.95}
          />
          Найти в библиотеке
        </MenuLinkItem>
        {folderAgents.length > 0 && <MenuSeparator />}
        {folderAgents.length > 0 && (
          <div className="px-2 py-1 text-caption text-subtle-foreground">
            Сохранить из папки
          </div>
        )}
        {folderAgents.map((agent) => (
          <MenuItem key={agent.id} onClick={() => commands.saveToMine(agent)}>
            <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{agent.name}</span>
              <span className="truncate text-[11.5px] text-subtle-foreground">
                {placementFolderName(agent.folderIds[0] ?? "")}
              </span>
            </span>
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}

function MineRow({
  agent,
  current,
  onOpen,
}: {
  agent: Agent;
  current: boolean;
  onOpen: () => void;
}) {
  const update = hasLibraryUpdate(agent);
  return (
    <button
      type="button"
      aria-current={current ? "true" : undefined}
      onClick={onOpen}
      className={cn(
        sidebarRowClassName,
        "h-8 w-full gap-2 rounded-[7px] px-2 aria-[current=true]:bg-active"
      )}
    >
      <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
      <span className="min-w-0 flex-1 truncate text-left">{agent.name}</span>
      {agent.origin === "library" && (
        <span
          title={`Из библиотеки · ${agent.author ?? "Luminescence"}`}
          className="inline-flex text-edge"
        >
          <LibraryOriginIcon className="size-3" />
        </span>
      )}
      {update && (
        <span
          title="Вышла новая версия"
          aria-label="Вышла новая версия"
          className="size-[7px] shrink-0 rounded-full bg-accent"
        />
      )}
      {agent.origin === "own" && agent.publication && (
        <span
          aria-label="Опубликован в библиотеке"
          className="inline-flex text-subtle-foreground"
        >
          <StatusGlobeIcon />
        </span>
      )}
    </button>
  );
}

export function FolderAgentsSection({ folderId }: { folderId: string }) {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const listed = agentsInFolder(agents, folderId);
  const folderAgent = useAgentUiStore((state) => state.folderAgent);
  const openFolderAgent = useAgentUiStore((state) => state.openFolderAgent);
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const startRename = useAgentUiStore((state) => state.startRename);
  const commands = useAgentCommands();
  const [open, setOpen] = useState(true);
  const current = listed.find((agent) => agent.id === folderAgent?.agentId);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!current || folderAgent?.folderId !== folderId) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }
      if (event.key === "F2") {
        event.preventDefault();
        startRename(current.id);
      }
      if (event.key === "Delete") {
        event.preventDefault();
        commands.deleteFromFolder(current, folderId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commands, current, folderAgent?.folderId, folderId, startRename]);

  return (
    <section className="group/agents mb-1">
      <div className="flex items-center pr-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex flex-1 cursor-pointer items-center gap-1 px-2 py-1 text-left text-caption text-subtle-foreground"
        >
          <ChevronDownTightIcon className={cn(!open && "-rotate-90")} />
          Агенты
        </button>
        <IconButton
          size="xs"
          label="Новый агент"
          className="opacity-0 group-hover/agents:opacity-100"
          onClick={() => openCreate({ scope: "folder", folderId })}
        >
          <PlusSmallIcon />
        </IconButton>
      </div>
      {open &&
        listed.map((agent) => (
          <FolderAgentRow
            key={agent.id}
            agent={agent}
            folderId={folderId}
            current={
              folderAgent?.agentId === agent.id &&
              folderAgent.folderId === folderId
            }
            onOpen={() => openFolderAgent(folderId, agent.id)}
          />
        ))}
    </section>
  );
}

function FolderAgentRow({
  agent,
  folderId,
  current,
  onOpen,
}: {
  agent: Agent;
  folderId: string;
  current: boolean;
  onOpen: () => void;
}) {
  const commands = useAgentCommands();
  const renamingId = useAgentUiStore((state) => state.renamingId);
  const startRename = useAgentUiStore((state) => state.startRename);
  const stopRename = useAgentUiStore((state) => state.stopRename);

  if (renamingId === agent.id) {
    return (
      <div className={cn(sidebarRowClassName, "gap-2 px-2 py-1")}>
        <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
        <RenameField
          name={agent.name}
          label="Новое имя агента"
          onRename={(name) => commands.rename(agent, name)}
          onDone={stopRename}
        />
      </div>
    );
  }

  return (
    <div className="group flex items-center">
      <button
        type="button"
        aria-current={current ? "true" : undefined}
        onClick={onOpen}
        className={cn(
          sidebarRowClassName,
          "h-8 flex-1 gap-2 rounded-[7px] px-2 aria-[current=true]:bg-active"
        )}
      >
        <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
        <span className="min-w-0 flex-1 truncate">{agent.name}</span>
      </button>
      <Menu>
        <MenuTrigger
          aria-label={`Действия: ${agent.name}`}
          className="mr-1 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 data-popup-open:opacity-100"
        >
          <RowDotsIcon />
        </MenuTrigger>
        <MenuContent aria-label={`Действия: ${agent.name}`} align="end">
          <MenuItem onClick={() => commands.newChat(agent, "folder")}>
            <ChatPlusIcon className="text-muted-foreground" />
            Новый чат с агентом
          </MenuItem>
          <MenuItem onClick={() => startRename(agent.id)}>
            <PencilIcon className="text-muted-foreground" />
            <span className="flex-1">Переименовать</span>
            <span className="text-caption text-subtle-foreground">F2</span>
          </MenuItem>
          <MenuItem onClick={() => commands.duplicate(agent, folderId)}>
            <CopyMenuIcon className="text-muted-foreground" />
            Дублировать
          </MenuItem>
          <MenuItem onClick={() => commands.saveToMine(agent)}>
            <PersonSaveIcon className="text-muted-foreground" />
            Сохранить в Мои агенты
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            className="text-danger"
            onClick={() => commands.deleteFromFolder(agent, folderId)}
          >
            <TrashMenuIcon />
            <span className="flex-1">Удалить агента</span>
            <span className="text-caption text-danger/70">Delete</span>
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
