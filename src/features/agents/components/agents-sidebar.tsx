"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  Copy,
  Library,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { RenameField } from "@/components/sidebar/rename-field";
import { sidebarRowClassName } from "@/components/sidebar/sidebar-panel";
import { ContextMenu } from "@/components/ui/context-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { agentQueries, useAgentCommands } from "@/features/agents/api";
import {
  agentsInFolder,
  filterMineAgents,
  groupByCategory,
  hasLibraryUpdate,
} from "@/features/agents/catalog";
import { AgentMark } from "@/features/agents/glyphs";
import {
  AGENT_FILTERS,
  type Agent,
  type AgentFilter,
} from "@/features/agents/model";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useAgentUiStore } from "@/stores/agent-ui";
import { useWorkspaceStore } from "@/stores/workspace";

export function AgentsSidebar() {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const [filter, setFilter] = useState<AgentFilter>("all");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const mineId = useAgentUiStore((state) => state.mineId);
  const selectMine = useAgentUiStore((state) => state.selectMine);
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const visible = filterMineAgents(agents, filter, searching ? query : "");
  const groups = groupByCategory(visible);
  const folderOnly = agents.filter(
    (agent) => !agent.inMine && agent.folderIds.length > 0
  );

  return (
    <aside
      aria-label="Мои агенты"
      className="flex h-full min-w-0 flex-col bg-background"
    >
      <header className="flex h-12 shrink-0 items-center gap-0.5 pr-2 pl-4">
        {searching ? (
          <>
            <IconButton
              label="Закрыть поиск"
              onClick={() => setSearching(false)}
            >
              <ArrowLeft />
            </IconButton>
            <input
              autoFocus
              aria-label="Найти агента"
              value={query}
              placeholder="Найти агента"
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-subtle-foreground"
            />
          </>
        ) : (
          <>
            <h2 className="flex-1 truncate text-body font-semibold">
              Мои агенты
            </h2>
            <IconButton label="Найти агента" onClick={() => setSearching(true)}>
              <Search />
            </IconButton>
            <AddMenu
              folderAgents={folderOnly}
              onCreate={() => openCreate({ scope: "mine" })}
            />
          </>
        )}
      </header>
      <div
        role="tablist"
        aria-label="Кто сделал агента"
        className="flex gap-1 px-3 pb-2"
      >
        {AGENT_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={filter === item.value}
            onClick={() => setFilter(item.value)}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-label",
              filter === item.value
                ? "bg-active font-medium text-foreground"
                : "text-muted-foreground hover:bg-hover"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {groups.length === 0 && (
          <p className="px-2 py-2 text-label text-subtle-foreground">
            Ничего не найдено
          </p>
        )}
        {groups.map((group) => {
          const open = !collapsed.has(group.category);
          return (
            <section key={group.category} className="mb-1">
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
                className="flex w-full cursor-pointer items-center gap-1 px-2 py-1 text-left text-caption text-subtle-foreground"
              >
                <ChevronDown
                  className={cn("size-3.5", !open && "-rotate-90")}
                />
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
      <div className="flex items-center gap-1 border-t border-border px-2 py-1.5">
        <Link
          href={routes.library}
          className="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-label text-muted-foreground hover:bg-hover"
        >
          <Library className="size-4" />
          Библиотека агентов
        </Link>
        <IconButton label="Скрыть панель" onClick={toggleSidebar}>
          <ChevronLeft />
        </IconButton>
      </div>
    </aside>
  );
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
        render={<MenuTrigger />}
      >
        <Plus />
      </IconButton>
      <MenuContent aria-label="Добавить агента" align="end">
        <MenuItem onClick={onCreate}>
          <Plus className="size-4 text-muted-foreground" />
          Новый агент
        </MenuItem>
        <MenuLinkItem href={routes.library}>
          <Library className="size-4 text-muted-foreground" />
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
            <span className="min-w-0 flex-1 truncate">{agent.name}</span>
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
  const commands = useAgentCommands();
  const renamingId = useAgentUiStore((state) => state.renamingId);
  const startRename = useAgentUiStore((state) => state.startRename);
  const stopRename = useAgentUiStore((state) => state.stopRename);
  const update = hasLibraryUpdate(agent);
  const row = (
    <div className="group flex items-center">
      <button
        type="button"
        aria-current={current ? "true" : undefined}
        onClick={onOpen}
        className={cn(
          sidebarRowClassName,
          "min-w-0 flex-1 gap-2 px-2 py-[7px]"
        )}
      >
        <AgentMark glyph={agent.glyph} hue={agent.hue} />
        <span className="min-w-0 flex-1 truncate">{agent.name}</span>
        {update && (
          <span
            aria-label="Есть обновление"
            className="size-1.5 rounded-full bg-accent"
          />
        )}
        {!update && agent.origin === "library" && (
          <Library
            className="size-3.5 text-accent"
            aria-label="Из библиотеки"
          />
        )}
        {!update && agent.origin === "own" && agent.publication && (
          <span
            aria-label="Опубликован"
            className="size-2 rounded-full border border-accent"
          />
        )}
      </button>
      <RowMenu agent={agent} />
    </div>
  );

  if (renamingId === agent.id) {
    return (
      <div className={cn(sidebarRowClassName, "gap-2 px-2 py-[7px]")}>
        <AgentMark glyph={agent.glyph} hue={agent.hue} />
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
    <ContextMenu
      title={`Агент · ${agent.name}`}
      entries={[
        {
          kind: "action",
          label: "Переименовать",
          hint: "F2",
          onSelect: () => startRename(agent.id),
        },
        {
          kind: "action",
          label: "Дублировать",
          onSelect: () => commands.duplicate(agent),
        },
        {
          kind: "action",
          label: "Убрать из Моих агентов",
          danger: true,
          onSelect: () => commands.removeFromMine(agent),
        },
      ]}
    >
      {row}
    </ContextMenu>
  );
}

function RowMenu({ agent }: { agent: Agent }) {
  const commands = useAgentCommands();
  const startRename = useAgentUiStore((state) => state.startRename);
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Действия: ${agent.name}`}
        onClick={(event) => event.stopPropagation()}
        className="inline-flex size-[22px] cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 data-popup-open:opacity-100"
      >
        <MoreHorizontal className="size-3.5" />
      </MenuTrigger>
      <MenuContent aria-label={`Действия: ${agent.name}`} align="end">
        <MenuItem
          onClick={(event) => {
            event.stopPropagation();
            startRename(agent.id);
          }}
        >
          Переименовать
        </MenuItem>
        <MenuItem onClick={() => commands.duplicate(agent)}>
          <Copy className="size-4 text-muted-foreground" />
          Дублировать
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          className="text-danger"
          onClick={() => commands.removeFromMine(agent)}
        >
          <Trash2 className="size-4" />
          Убрать из Моих агентов
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

export function FolderAgentsSection({ folderId }: { folderId: string }) {
  const { data: agents } = useSuspenseQuery(agentQueries.list());
  const listed = agentsInFolder(agents, folderId);
  const folderAgent = useAgentUiStore((state) => state.folderAgent);
  const openFolderAgent = useAgentUiStore((state) => state.openFolderAgent);
  const openCreate = useAgentUiStore((state) => state.openCreate);
  const [open, setOpen] = useState(true);

  return (
    <section className="group/agents mb-1">
      <div className="flex items-center pr-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex flex-1 cursor-pointer items-center gap-1 px-2 py-1 text-left text-caption text-subtle-foreground"
        >
          <ChevronDown className={cn("size-3.5", !open && "-rotate-90")} />
          Агенты
        </button>
        <IconButton
          size="xs"
          label="Новый агент"
          className="opacity-0 group-hover/agents:opacity-100"
          onClick={() => openCreate({ scope: "folder", folderId })}
        >
          <Plus />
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
        className={cn(sidebarRowClassName, "flex-1 gap-2 px-2 py-1")}
      >
        <AgentMark glyph={agent.glyph} hue={agent.hue} size="sm" />
        <span className="min-w-0 flex-1 truncate">{agent.name}</span>
      </button>
      <Menu>
        <MenuTrigger
          aria-label={`Действия: ${agent.name}`}
          className="mr-1 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 data-popup-open:opacity-100"
        >
          <MoreHorizontal className="size-3.5" />
        </MenuTrigger>
        <MenuContent aria-label={`Действия: ${agent.name}`} align="end">
          <MenuItem onClick={() => startRename(agent.id)}>
            Переименовать
          </MenuItem>
          <MenuItem onClick={() => commands.duplicate(agent, folderId)}>
            <Copy className="size-4 text-muted-foreground" />
            Дублировать
          </MenuItem>
          <MenuItem onClick={() => commands.saveToMine(agent)}>
            <Bookmark className="size-4 text-muted-foreground" />
            {agent.inMine ? "Открыть в Моих агентах" : "Сохранить в Мои агенты"}
          </MenuItem>
          <MenuSeparator />
          <MenuItem
            className="text-danger"
            onClick={() => commands.deleteFromFolder(agent, folderId)}
          >
            <Trash2 className="size-4" />
            Удалить
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  );
}
