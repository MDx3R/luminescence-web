"use client";

import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  cloneElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { NodePropertiesIcon } from "@/components/icons";
import { useRenameField } from "@/components/sidebar/rename-field";
import {
  ContextMenu,
  type ContextMenuEntry,
  RowMenuGlyph,
} from "@/components/ui/context-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { draftChatHref } from "@/features/chats/draft";
import {
  folderQueries,
  useRemoveEntry,
  useRenameEntry,
} from "@/features/folders/api";
import { ChatStatusIcon } from "@/features/folders/components/chat-status-icon";
import type {
  ChatEntry,
  DocumentEntry,
  Folder,
  FolderEntry,
  FolderTree,
} from "@/features/folders/model";
import {
  activeFolderId,
  AGENTS_EMPTY,
  attentionFor,
  DOCUMENTS_EMPTY,
  documentRows,
  FOLDER_SEARCH_EMPTY,
  FOLDER_SEARCH_PLACEHOLDER,
  folderTile,
  groupChats,
  INITIAL_PINNED_FOLDERS,
  LOOSE_FOLDER_ID,
  LOOSE_FOLDER_NAME,
  otherFoldersNeedAttention,
  paletteGroups,
  type PaletteCommandId,
  type PaletteItem,
  previewChats,
  SEARCH_EMPTY,
  SEARCH_EMPTY_IN_FOLDER,
  SEARCH_PLACEHOLDER_ALL,
  SEARCH_PLACEHOLDER_FOLDER,
  type SwitcherItem,
  switcherGroups,
  toggleMember,
} from "@/features/folders/sidebar-model";
import { sidebarStatusLabel } from "@/features/folders/status";
import {
  findLatestChat,
  listFolderChats,
  listFolderDocuments,
} from "@/features/folders/tree";
import { useEntryMenu } from "@/features/folders/use-entry-menu";
import {
  HomeChatIcon,
  HomeDocumentIcon,
  HomeRunIcon,
} from "@/features/home/components/home-icons";
import { presetQueries } from "@/features/presets/api";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { getNow } from "@/lib/clock";
import { parseScreen, routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { FOLDER_SETTINGS } from "@/mocks/folders";
import { renameTarget } from "@/stores/rename";
import { useToastStore } from "@/stores/toast";
import { useWorkspaceStore } from "@/stores/workspace";

const rowClassName =
  "flex h-[30px] w-full min-w-0 cursor-pointer items-center gap-[7px] rounded-md px-2 text-left text-ui text-foreground hover:bg-hover aria-[current=page]:bg-active data-[menu=true]:bg-active";

type AgentGlyph = "book" | "shield" | "compass" | "pen";

type FolderAgent = {
  id: string;
  name: string;
  glyph: AgentGlyph;
  tint: string;
  hue: string;
};

const AGENT_GLYPH: Record<AgentGlyph, string> = {
  book: "M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  shield: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z M9 12l2 2 4-4",
  compass: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  pen: "M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4",
};

const SEED_AGENTS: Record<string, FolderAgent[]> = {
  "ml-coursework": [
    {
      id: "an",
      name: "Аналитик литературы",
      glyph: "book",
      tint: "#FEF3E2",
      hue: "#B45309",
    },
    {
      id: "nk",
      name: "Нормоконтролёр",
      glyph: "shield",
      tint: "#E7F6EC",
      hue: "#15803D",
    },
    {
      id: "mt",
      name: "Методолог",
      glyph: "compass",
      tint: "#E0F2F7",
      hue: "#0E7490",
    },
  ],
};

export function FoldersPanel() {
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const pathname = usePathname();
  const router = useRouter();
  const [overrideId, setOverrideId] = useState<string | null>(null);
  const [seenPath, setSeenPath] = useState(pathname);
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setOverrideId(null);
  }

  const folderId = activeFolderId(tree, pathname, overrideId);
  const folder = tree.folders.find((item) => item.id === folderId);
  const loose = folderId === LOOSE_FOLDER_ID;
  const settings = useQuery({
    ...folderQueries.settings(folder?.id ?? "ml-coursework"),
    enabled: folder !== undefined,
  });
  const presetId =
    settings.data?.presetId ??
    FOLDER_SETTINGS.find((item) => item.folderId === folder?.id)?.presetId ??
    "universal-assistant";
  const newChatHref = draftChatHref(
    presetId,
    folder ? { folderId: folder.id } : undefined
  );

  const screen = parseScreen(pathname);
  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const showToast = useToastStore((state) => state.showToast);
  const [pinnedIds, setPinnedIds] = useState<ReadonlySet<string>>(
    () => new Set(INITIAL_PINNED_FOLDERS)
  );
  const [chatPins, setChatPins] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [closedSections, setClosedSections] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [openSubs, setOpenSubs] = useState<ReadonlySet<string>>(
    () => new Set(["chapters"])
  );
  const [shownLists, setShownLists] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const switcherAnchorRef = useRef<HTMLButtonElement>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");
  const [paletteScoped, setPaletteScoped] = useState(true);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [agents, setAgents] =
    useState<Readonly<Record<string, FolderAgent[]>>>(SEED_AGENTS);
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(
    screen?.screen === "document" ? screen.id : null
  );
  const [highlightPath, setHighlightPath] = useState(pathname);
  const [autoComplete, setAutoComplete] = useState<
    Readonly<Record<string, boolean>>
  >({});
  if (pathname !== highlightPath) {
    setHighlightPath(pathname);
    if (screen?.screen === "document") {
      setHighlightId(screen.id);
      setSelectedAgent(null);
    }
  }
  // У «Без папки» нет настроек: окно закрывается, кнопка не рисуется.
  if (loose && settingsOpen) setSettingsOpen(false);

  const closePalette = () => {
    setPaletteOpen(false);
    setPaletteQuery("");
    setPaletteScoped(true);
    setPaletteIndex(0);
  };
  const openPalette = () => {
    setSwitcherOpen(false);
    setSettingsOpen(false);
    setPaletteOpen(true);
    setPaletteIndex(0);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setSwitcherOpen(false);
        setSettingsOpen(false);
        setPaletteOpen(true);
        setPaletteIndex(0);
        return;
      }
      if ((event.metaKey || event.ctrlKey) && key === "n") {
        const target = event.target;
        if (
          target instanceof HTMLInputElement ||
          target instanceof HTMLTextAreaElement
        ) {
          return;
        }
        event.preventDefault();
        router.push(newChatHref);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newChatHref, router]);

  const pickFolder = (id: string) => {
    setOverrideId(id);
    setSwitcherOpen(false);
    closePalette();
    const nextFolder = tree.folders.find((item) => item.id === id);
    const nextChats =
      id === LOOSE_FOLDER_ID
        ? tree.looseChats
        : nextFolder
          ? listFolderChats(nextFolder)
          : [];
    setHighlightId(nextChats[0]?.id ?? null);
    setSelectedAgent(null);
  };
  const runCommand = (id: PaletteCommandId) => {
    closePalette();
    if (id === "new-chat") router.push(newChatHref);
    else if (id === "switch-folder") setSwitcherOpen(true);
    else if (id === "folder-settings" && folder) setSettingsOpen(true);
    else if (id === "collapse") toggleSidebar();
    else if (id === "new-folder")
      showToast("Новая папка создана · переименуйте её");
  };
  const openPaletteItem = (item: PaletteItem) => {
    if (item.kind === "command") {
      runCommand(item.id);
      return;
    }
    if (item.kind === "folder") {
      pickFolder(item.id);
      return;
    }
    closePalette();
    if (item.kind === "chat") {
      const owner = tree.folders.find((candidate) =>
        listFolderChats(candidate).some((chat) => chat.id === item.id)
      );
      if (owner) setOverrideId(owner.id);
      else setOverrideId(LOOSE_FOLDER_ID);
      router.push(routes.chat(item.id));
      return;
    }
    setHighlightId(item.id);
    setSelectedAgent(null);
    router.push(routes.document(item.id));
  };
  const togglePinned = (id: string) =>
    setPinnedIds((current) => toggleMember(current, id, pathname).ids);
  const toggleSection = (key: string) =>
    setClosedSections((current) => toggleMember(current, key, pathname).ids);
  const toggleSub = (id: string) =>
    setOpenSubs((current) => toggleMember(current, id, pathname).ids);

  const name = folder?.name ?? LOOSE_FOLDER_NAME;
  const tile = folderTile({ id: folderId, name });
  const attentionCount = otherFoldersNeedAttention(tree, folderId);
  const attentionTip = `Ждут вас в других папках: ${attentionCount}`;
  const chats = loose ? tree.looseChats : folder ? listFolderChats(folder) : [];
  const preview = previewChats(chats, shownLists.has(folderId), chatPins);
  const groups = groupChats(preview.visible, getNow(), chatPins);
  const docs = folder ? documentRows(folder.entries, openSubs, "") : [];
  const folderAgents = loose ? [] : (agents[folderId] ?? []);
  const addAgent = () => {
    const id = `agent-${folderAgents.length + 1}`;
    setAgents((current) => ({
      ...current,
      [folderId]: [
        ...(current[folderId] ?? []),
        {
          id,
          name:
            folderAgents.length === 0
              ? "Новый агент"
              : `Новый агент ${folderAgents.length + 1}`,
          glyph: "pen",
          tint: "#EEEEFB",
          hue: "#5B5BD6",
        },
      ],
    }));
    setClosedSections((current) => {
      const next = new Set(current);
      next.delete(`${folderId}:agents`);
      return next;
    });
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative z-30 flex h-12 shrink-0 items-center gap-0.5 px-2">
        <FolderChip
          anchorRef={switcherAnchorRef}
          open={switcherOpen}
          label={`Папка ${name}, сменить`}
          onClick={() => {
            setSettingsOpen(false);
            closePalette();
            setSwitcherOpen((open) => !open);
          }}
        >
          {loose ? (
            <HeaderLooseMark />
          ) : (
            <span
              aria-hidden
              className={cn(
                "inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] text-[11px] font-semibold",
                tile.className
              )}
            >
              {tile.initial}
            </span>
          )}
          <span className="min-w-0 truncate text-body font-semibold">
            {name}
          </span>
          <ChevronDown
            aria-hidden
            className="size-3 shrink-0 stroke-[2.6] text-subtle-foreground"
          />
          {attentionCount > 0 && (
            <Tooltip>
              <TooltipTrigger
                render={<span />}
                aria-label={attentionTip}
                className="size-[7px] shrink-0 rounded-full bg-warning"
              />
              <TooltipContent>{attentionTip}</TooltipContent>
            </Tooltip>
          )}
        </FolderChip>
        {!loose && (
          <IconButton
            label="Настройки папки"
            tooltipAlign="end"
            active={settingsOpen}
            aria-haspopup="dialog"
            aria-expanded={settingsOpen}
            className="ml-auto [&_svg]:size-[18px]"
            onClick={() => {
              setSwitcherOpen(false);
              setSettingsOpen((open) => !open);
            }}
          >
            <NodePropertiesIcon />
          </IconButton>
        )}
        <IconButton
          label="Поиск · Ctrl + K"
          tooltipAlign="end"
          className={cn("[&_svg]:size-[18px]", loose && "ml-auto")}
          onClick={() => {
            if (paletteOpen) closePalette();
            else openPalette();
          }}
        >
          <Search />
        </IconButton>
      </div>

      {paletteOpen && (
        <CommandPalette
          tree={tree}
          folderId={folderId}
          folderName={name}
          loose={loose}
          tileClassName={tile.className}
          initial={loose ? "" : tile.initial}
          query={paletteQuery}
          scoped={paletteScoped}
          index={paletteIndex}
          onQuery={(value) => {
            setPaletteQuery(value);
            setPaletteIndex(0);
          }}
          onUnscope={() => setPaletteScoped(false)}
          onIndex={setPaletteIndex}
          onPick={openPaletteItem}
          onClose={closePalette}
        />
      )}

      {(switcherOpen || settingsOpen) && (
        <button
          type="button"
          aria-label="Закрыть"
          className="absolute inset-0 z-20"
          onClick={() => {
            setSwitcherOpen(false);
            setSettingsOpen(false);
          }}
        />
      )}

      {switcherOpen && (
        <FolderSwitcher
          anchorRef={switcherAnchorRef}
          tree={tree}
          currentId={folderId}
          pinnedIds={pinnedIds}
          onPick={pickFolder}
          onTogglePin={togglePinned}
          onNewFolder={() => showToast("Новая папка создана · переименуйте её")}
          onClose={() => setSwitcherOpen(false)}
        />
      )}
      {settingsOpen && folder && (
        <Suspense fallback={null}>
          <FolderSettingsDialog
            folder={folder}
            autoComplete={autoComplete[folder.id] !== false}
            onAutoComplete={(on) =>
              setAutoComplete((current) => ({ ...current, [folder.id]: on }))
            }
            onClose={() => setSettingsOpen(false)}
          />
        </Suspense>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-2 pt-0.5 pb-4">
        {!loose && (
          <Section
            title="Агенты"
            open={!closedSections.has(`${folderId}:agents`)}
            addLabel="Новый агент"
            onAdd={addAgent}
            onToggle={() => toggleSection(`${folderId}:agents`)}
          >
            {folderAgents.length === 0 ? (
              <p className="py-1 pr-2 pl-[31px] text-label text-edge">
                {AGENTS_EMPTY}
              </p>
            ) : (
              folderAgents.map((agent) => (
                <AgentRow
                  key={agent.id}
                  agent={agent}
                  selected={selectedAgent === agent.id}
                  onPick={() => {
                    setSelectedAgent(agent.id);
                    setHighlightId(null);
                  }}
                  onRename={(next) =>
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).map((item) =>
                        item.id === agent.id ? { ...item, name: next } : item
                      ),
                    }))
                  }
                  onDuplicate={() =>
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).flatMap((item) =>
                        item.id === agent.id
                          ? [
                              item,
                              {
                                ...item,
                                id: `${item.id}-copy`,
                                name: `${item.name} (копия)`,
                              },
                            ]
                          : [item]
                      ),
                    }))
                  }
                  onDelete={() => {
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).filter(
                        (item) => item.id !== agent.id
                      ),
                    }));
                    if (selectedAgent === agent.id) setSelectedAgent(null);
                  }}
                  onChat={() => router.push(newChatHref)}
                  onSave={() =>
                    showToast(`«${agent.name}» сохранён в Мои агенты`)
                  }
                />
              ))
            )}
          </Section>
        )}
        <Section
          title="Чаты"
          open={!closedSections.has(`${folderId}:chats`)}
          addLabel="Новый чат · Ctrl + N"
          addHref={newChatHref}
          className={loose ? undefined : "mt-2.5"}
          onToggle={() => toggleSection(`${folderId}:chats`)}
        >
          {groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-px">
              <div className="px-2 pt-1.5 pb-0.5 text-caption text-edge">
                {group.label}
              </div>
              {group.chats.map((chat) => (
                <ChatRow
                  key={chat.id}
                  chat={chat}
                  current={highlightId === chat.id}
                  pinned={chatPins.has(chat.id)}
                  onPin={() =>
                    setChatPins(
                      (current) => toggleMember(current, chat.id, pathname).ids
                    )
                  }
                  onMove={() => {
                    setSettingsOpen(false);
                    setSwitcherOpen(true);
                  }}
                />
              ))}
            </div>
          ))}
          {preview.moreLabel && (
            <button
              type="button"
              onClick={() =>
                setShownLists(
                  (current) => toggleMember(current, folderId, pathname).ids
                )
              }
              className="h-7 cursor-pointer rounded-md pr-2 pl-[31px] text-left text-label text-subtle-foreground hover:bg-hover"
            >
              {preview.moreLabel}
            </button>
          )}
        </Section>
        {!loose && folder && (
          <Section
            title="Документы"
            open={!closedSections.has(`${folderId}:docs`)}
            addLabel="Новый документ"
            className="mt-2.5"
            onAdd={() => showToast(`Новый документ в «${folder.name}»`)}
            onToggle={() => toggleSection(`${folderId}:docs`)}
          >
            {docs.length === 0 ? (
              <p className="py-1 pr-2 pl-[31px] text-label text-edge">
                {DOCUMENTS_EMPTY}
              </p>
            ) : (
              docs.map((row) =>
                row.kind === "subfolder" ? (
                  <SubfolderRow
                    key={row.folder.id}
                    folder={row.folder}
                    open={row.open}
                    count={row.count}
                    onToggle={() => toggleSub(row.folder.id)}
                  />
                ) : (
                  <DocumentRow
                    key={row.document.id}
                    document={row.document}
                    nested={row.nested}
                    current={highlightId === row.document.id}
                    onOpenWithChat={() => {
                      const latest = findLatestChat(folder);
                      if (latest) router.push(routes.chat(latest.id));
                    }}
                  />
                )
              )
            )}
          </Section>
        )}
      </div>
    </div>
  );
}

function FolderChip({
  anchorRef,
  open,
  label,
  onClick,
  children,
}: {
  anchorRef: RefObject<HTMLButtonElement | null>;
  open: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const button = (
    <button
      ref={anchorRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={label}
      onClick={onClick}
      className={cn(
        "flex h-8 min-w-0 shrink cursor-pointer items-center gap-2 rounded-[7px] px-1.5 text-left text-foreground hover:bg-hover",
        open && "bg-active hover:bg-active"
      )}
    >
      {children}
    </button>
  );
  if (open) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>Сменить папку</TooltipContent>
    </Tooltip>
  );
}

function CommandPalette({
  tree,
  folderId,
  folderName,
  loose,
  tileClassName,
  initial,
  query,
  scoped,
  index,
  onQuery,
  onUnscope,
  onIndex,
  onPick,
  onClose,
}: {
  tree: FolderTree;
  folderId: string;
  folderName: string;
  loose: boolean;
  tileClassName: string;
  initial: string;
  query: string;
  scoped: boolean;
  index: number;
  onQuery: (value: string) => void;
  onUnscope: () => void;
  onIndex: (index: number) => void;
  onPick: (item: PaletteItem) => void;
  onClose: () => void;
}) {
  const groups = paletteGroups(tree, folderId, query, scoped);
  const items = groups.flatMap((group) => group.items);
  const active = Math.min(index, Math.max(items.length - 1, 0));
  let cursor = 0;

  return createPortal(
    <>
      <button
        type="button"
        aria-label="Закрыть поиск"
        className="fixed inset-0 z-40 bg-[rgba(31,30,29,0.16)]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Поиск"
        className="fixed top-24 left-1/2 z-[41] w-[640px] max-w-[calc(100vw-32px)] -translate-x-1/2 overflow-hidden rounded-xl bg-surface shadow-[0_0_0_1px_rgba(31,30,29,0.06),0_24px_60px_rgba(31,30,29,0.20)]"
      >
        <div className="flex h-14 items-center gap-2.5 border-b border-separator pr-3.5 pl-[18px]">
          <Search
            aria-hidden
            className="size-[18px] shrink-0 text-subtle-foreground"
          />
          {scoped && (
            <span className="inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full bg-separator pr-1 pl-1 text-body font-medium">
              {loose ? (
                <span
                  aria-hidden
                  className="inline-flex size-[18px] items-center justify-center rounded-full bg-hover"
                />
              ) : (
                <span
                  aria-hidden
                  className={cn(
                    "inline-flex size-[18px] items-center justify-center rounded-full text-[10px] font-semibold",
                    tileClassName
                  )}
                >
                  {initial}
                </span>
              )}
              {folderName}
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Искать во всех папках"
                      onClick={onUnscope}
                      className="inline-flex size-[18px] cursor-pointer items-center justify-center rounded-full text-subtle-foreground"
                    >
                      <X className="size-2.5 stroke-[3]" />
                    </button>
                  }
                />
                <TooltipContent>Искать везде · Backspace</TooltipContent>
              </Tooltip>
            </span>
          )}
          <label className="min-w-0 flex-1">
            <span className="sr-only">Запрос</span>
            <input
              value={query}
              autoFocus
              placeholder={
                scoped ? SEARCH_PLACEHOLDER_FOLDER : SEARCH_PLACEHOLDER_ALL
              }
              onChange={(event) => onQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  onClose();
                } else if (
                  event.key === "Backspace" &&
                  scoped &&
                  query === ""
                ) {
                  event.preventDefault();
                  onUnscope();
                } else if (event.key === "ArrowDown" && items.length > 0) {
                  event.preventDefault();
                  onIndex((active + 1) % items.length);
                } else if (event.key === "ArrowUp" && items.length > 0) {
                  event.preventDefault();
                  onIndex((active - 1 + items.length) % items.length);
                } else if (event.key === "Enter" && items[active]) {
                  event.preventDefault();
                  onPick(items[active]);
                }
              }}
              className="w-full bg-transparent text-[16px] text-foreground outline-none placeholder:text-edge focus-visible:outline-none"
            />
          </label>
          <IconButton
            label="Очистить · Esc"
            tooltipAlign="end"
            onClick={onClose}
          >
            <X className="size-4" />
          </IconButton>
        </div>
        <div className="max-h-[440px] overflow-y-auto px-2 pt-1.5 pb-2">
          {groups.length === 0 ? (
            <p className="px-3 py-[18px] text-[14px] text-subtle-foreground">
              {scoped ? SEARCH_EMPTY_IN_FOLDER : SEARCH_EMPTY}
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.title}>
                <div className="px-3 pt-2.5 pb-1 text-meta text-edge">
                  {group.title}
                </div>
                {group.items.map((item) => {
                  const itemIndex = cursor++;
                  const marked = markName(item.name, query);
                  return (
                    <button
                      key={`${item.kind}-${item.id}`}
                      type="button"
                      aria-current={itemIndex === active ? "true" : undefined}
                      onMouseEnter={() => onIndex(itemIndex)}
                      onClick={() => onPick(item)}
                      className={cn(
                        "flex h-10 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-[14px] text-foreground",
                        itemIndex === active && "bg-separator"
                      )}
                    >
                      <PaletteIcon item={item} />
                      <span className="min-w-0 truncate">
                        {marked.pre}
                        {marked.hit && (
                          <mark className="rounded-[3px] bg-[#FDF0C4] text-inherit">
                            {marked.hit}
                          </mark>
                        )}
                        {marked.post}
                      </span>
                      <span className="flex-1" />
                      {item.kind !== "folder" &&
                        item.kind !== "command" &&
                        !scoped && (
                          <span className="text-ui whitespace-nowrap text-edge">
                            {item.where}
                          </span>
                        )}
                      {item.kind === "command" && item.shortcut && (
                        <kbd className="inline-flex h-5 items-center rounded-full bg-hover px-2 text-meta font-medium text-muted-foreground">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="flex h-[34px] items-center justify-center gap-[18px] text-label text-edge">
          <span>
            <b className="font-semibold text-muted-foreground">↑↓</b> навигация
          </span>
          <span>
            <b className="font-semibold text-muted-foreground">↵</b> открыть
          </span>
          <span>
            <b className="font-semibold text-muted-foreground">esc</b> отмена
          </span>
          {scoped && (
            <span>
              <b className="font-semibold text-muted-foreground">Backspace</b>{" "}
              искать везде
            </span>
          )}
        </div>
      </div>
    </>,
    document.body
  );
}

function markName(name: string, query: string) {
  const normalized = query.trim().toLocaleLowerCase("ru");
  if (!normalized) return { pre: name, hit: "", post: "" };
  const index = name.toLocaleLowerCase("ru").indexOf(normalized);
  if (index < 0) return { pre: name, hit: "", post: "" };
  return {
    pre: name.slice(0, index),
    hit: name.slice(index, index + normalized.length),
    post: name.slice(index + normalized.length),
  };
}

function PaletteIcon({ item }: { item: PaletteItem }) {
  const path =
    item.kind === "document"
      ? "M14 3H7.5A2.5 2.5 0 0 0 5 5.5v13A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V8z M14 3v3.5A1.5 1.5 0 0 0 15.5 8H19"
      : item.kind === "folder"
        ? "M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z"
        : item.kind === "command"
          ? "m9 18 6-6-6-6"
          : "M20 14.5a3 3 0 0 1-3 3H9.3l-4.5 3.2a.5.5 0 0 1-.8-.4V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.95}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4 shrink-0 text-subtle-foreground"
    >
      <path d={path} />
    </svg>
  );
}

function AgentRow({
  agent,
  selected,
  onPick,
  onRename,
  onDuplicate,
  onDelete,
  onChat,
  onSave,
}: {
  agent: FolderAgent;
  selected: boolean;
  onPick: () => void;
  onRename: (name: string) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onChat: () => void;
  onSave: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(agent.name);
  const entries: ContextMenuEntry[] = [
    {
      kind: "action",
      label: "Новый чат с агентом",
      icon: "chat",
      onSelect: onChat,
    },
    { kind: "separator", id: "edit" },
    {
      kind: "action",
      label: "Переименовать",
      icon: "rename",
      shortcut: "F2",
      onSelect: () => {
        setDraft(agent.name);
        setEditing(true);
      },
    },
    {
      kind: "action",
      label: "Дублировать",
      icon: "dup",
      onSelect: onDuplicate,
    },
    {
      kind: "action",
      label: "Сохранить в Мои агенты",
      icon: "source",
      onSelect: onSave,
    },
    { kind: "separator", id: "danger" },
    {
      kind: "action",
      label: "Удалить",
      icon: "trash",
      shortcut: "Delete",
      danger: true,
      onSelect: onDelete,
    },
  ];
  return (
    <RowShell name={agent.name} entries={entries} selected={selected}>
      <button
        type="button"
        aria-current={selected ? "page" : undefined}
        onClick={onPick}
        className={rowClassName}
      >
        <AgentTile agent={agent} />
        {editing ? (
          <input
            value={draft}
            aria-label="Новое название"
            autoFocus
            onChange={(event) => setDraft(event.target.value)}
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                const next = draft.trim();
                if (next) onRename(next);
                setEditing(false);
              } else if (event.key === "Escape") setEditing(false);
            }}
            onBlur={() => {
              const next = draft.trim();
              if (next) onRename(next);
              setEditing(false);
            }}
            className="h-[22px] min-w-0 flex-1 rounded-[5px] border border-accent bg-surface px-1 text-ui outline-none"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate">{agent.name}</span>
        )}
      </button>
    </RowShell>
  );
}

function AgentTile({ agent }: { agent: FolderAgent }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px]"
      style={{ background: agent.tint, color: agent.hue }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-3"
      >
        <path d={AGENT_GLYPH[agent.glyph]} />
      </svg>
    </span>
  );
}

function Section({
  title,
  open,
  addLabel,
  addHref,
  onAdd,
  onToggle,
  className,
  children,
}: {
  title: string;
  open: boolean;
  addLabel: string;
  addHref?: ReturnType<typeof draftChatHref>;
  onAdd?: () => void;
  onToggle: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("group/sec flex flex-col gap-px", className)}>
      <div className="flex h-7 items-center gap-1 pr-0.5 pl-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-1 text-left text-meta font-medium text-subtle-foreground"
        >
          {title}
          <ChevronDown
            aria-hidden
            className={cn("size-2.5 stroke-[3]", !open && "-rotate-90")}
          />
        </button>
        <IconButton
          size="xs"
          label={addLabel}
          tooltipSide="bottom"
          tooltipAlign="end"
          className="rounded-[5px] opacity-0 group-hover/sec:opacity-100 focus-visible:opacity-100"
          onClick={onAdd}
          {...(addHref ? { render: <Link href={addHref} /> } : {})}
        >
          <Plus className="stroke-[2.25]" />
        </IconButton>
      </div>
      {open && children}
    </section>
  );
}

function ChatRow({
  chat,
  current = false,
  pinned = false,
  onPin,
  onMove,
}: {
  chat: ChatEntry;
  current?: boolean;
  pinned?: boolean;
  onPin?: () => void;
  onMove?: () => void;
}) {
  const href = routes.chat(chat.id);
  const entries = useEntryMenu(chat, { pinned, onPin, onMove });
  const renameField = useRenameSlot(chat, "Новое название чата");
  const Icon = chat.startedFromGraph ? HomeRunIcon : HomeChatIcon;
  const icon = (
    <Icon
      strokeWidth={1.95}
      className="size-4 shrink-0 text-muted-foreground"
    />
  );
  if (renameField) {
    return (
      <div className={rowClassName}>
        {icon}
        {renameField}
      </div>
    );
  }
  const statusLabel = chat.status ? sidebarStatusLabel(chat.status) : null;
  return (
    <RowShell name={chat.name} entries={entries} selected={current}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={rowClassName}
      >
        {icon}
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            chat.status === "unread" && "font-semibold"
          )}
        >
          {chat.name}
        </span>
        {chat.status && statusLabel && (
          <Tooltip>
            <TooltipTrigger
              render={<span />}
              aria-label={statusLabel}
              className="inline-flex group-hover/row:invisible"
            >
              <ChatStatusIcon status={chat.status} />
            </TooltipTrigger>
            <TooltipContent align="end">{statusLabel}</TooltipContent>
          </Tooltip>
        )}
      </Link>
    </RowShell>
  );
}

function DocumentRow({
  document,
  nested = false,
  current = false,
  onOpenWithChat,
}: {
  document: DocumentEntry;
  nested?: boolean;
  current?: boolean;
  onOpenWithChat?: () => void;
}) {
  const href = routes.document(document.id);
  const entries = useEntryMenu(document, { onOpenWithChat });
  const renameField = useRenameSlot(document, "Новое название документа");
  const icon = (
    <HomeDocumentIcon
      strokeWidth={1.95}
      className="size-4 shrink-0 text-muted-foreground"
    />
  );
  if (renameField) {
    return (
      <div className={cn(rowClassName, nested && "pl-[30px]")}>
        {icon}
        {renameField}
      </div>
    );
  }
  return (
    <RowShell name={document.name} entries={entries} selected={current}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={cn(rowClassName, nested && "pl-[30px]")}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{document.name}</span>
      </Link>
    </RowShell>
  );
}

function SubfolderRow({
  folder,
  open,
  count,
  onToggle,
}: {
  folder: Folder;
  open: boolean;
  count: number;
  onToggle: () => void;
}) {
  const entries = useEntryMenu(folder);
  const renameField = useRenameSlot(folder, "Новое название папки");
  if (renameField) {
    return (
      <div className={rowClassName}>
        <ChevronRight
          aria-hidden
          className="size-3.5 shrink-0 text-subtle-foreground"
        />
        <SubfolderIcon />
        {renameField}
      </div>
    );
  }
  return (
    <RowShell name={folder.name} entries={entries}>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className={rowClassName}
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 shrink-0 text-subtle-foreground",
            open && "rotate-90"
          )}
        />
        <SubfolderIcon />
        <span className="min-w-0 flex-1 truncate">{folder.name}</span>
        {!open && <span className="text-caption text-edge">{count}</span>}
      </button>
    </RowShell>
  );
}

function RowShell({
  name,
  entries,
  selected = false,
  children,
}: {
  name: string;
  entries: ContextMenuEntry[];
  selected?: boolean;
  children: ReactElement<{ className?: string; "data-menu"?: "true" }>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contextOpen, setContextOpen] = useState(false);
  const rowOpen = menuOpen || contextOpen;
  const row = cloneElement(children, {
    "data-menu": rowOpen ? "true" : undefined,
    className: cn(children.props.className, rowOpen && "bg-active"),
  });
  return (
    <div className="group/row relative">
      <ContextMenu
        title={`Действия: ${name}`}
        entries={entries}
        plain
        onOpenChange={setContextOpen}
      >
        {row}
      </ContextMenu>
      <Menu open={menuOpen} onOpenChange={setMenuOpen}>
        <Tooltip>
          <TooltipTrigger
            render={
              <MenuTrigger
                aria-label={`Действия: ${name}`}
                className={cn(
                  "absolute top-1 right-1 z-10 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-[5px] text-muted-foreground opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 aria-expanded:bg-active aria-expanded:opacity-100",
                  selected || menuOpen ? "bg-active" : "hover:bg-hover"
                )}
              >
                <Ellipsis className="size-4" />
              </MenuTrigger>
            }
          />
          {!menuOpen && (
            <TooltipContent side="bottom" align="end">
              Действия
            </TooltipContent>
          )}
        </Tooltip>
        <MenuContent
          align="end"
          sideOffset={4}
          aria-label={`Действия: ${name}`}
          className="w-[232px] rounded-xl p-[5px]"
        >
          <EntryMenuItems entries={entries} />
        </MenuContent>
      </Menu>
    </div>
  );
}

function EntryMenuItems({ entries }: { entries: ContextMenuEntry[] }) {
  return entries.map((entry) => {
    if (entry.kind === "separator") return <MenuSeparator key={entry.id} />;
    const label = (
      <>
        {entry.icon && <RowMenuGlyph name={entry.icon} />}
        <span className="min-w-0 flex-1 truncate">{entry.label}</span>
        {entry.shortcut && (
          <span className="text-meta whitespace-nowrap text-subtle-foreground">
            {entry.shortcut}
          </span>
        )}
        {entry.hint && (
          <span className="font-mono text-micro whitespace-nowrap text-subtle-foreground">
            {entry.hint}
          </span>
        )}
      </>
    );
    if (entry.kind === "link") {
      return (
        <MenuLinkItem key={entry.label} render={<Link href={entry.href} />}>
          {label}
        </MenuLinkItem>
      );
    }
    return (
      <MenuItem
        key={entry.label}
        disabled={entry.disabled}
        onClick={entry.onSelect}
        className={cn(
          "data-disabled:cursor-default data-disabled:text-subtle-foreground",
          entry.danger && "text-danger-icon"
        )}
      >
        {label}
      </MenuItem>
    );
  });
}

function useRenameSlot(entry: FolderEntry, label: string): ReactNode {
  const renameEntry = useRenameEntry();
  return useRenameField({
    target: renameTarget(entry.kind, entry.id),
    name: entry.name,
    label,
    onRename: (name) => renameEntry(entry.id, name),
  });
}

function FolderSwitcher({
  anchorRef,
  tree,
  currentId,
  pinnedIds,
  onPick,
  onTogglePin,
  onNewFolder,
  onClose,
}: {
  anchorRef: RefObject<HTMLButtonElement | null>;
  tree: FolderTree;
  currentId: string;
  pinnedIds: ReadonlySet<string>;
  onPick: (id: string) => void;
  onTogglePin: (id: string) => void;
  onNewFolder: () => void;
  onClose: () => void;
}) {
  const popupRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [cursorQuery, setCursorQuery] = useState("");
  if (query !== cursorQuery) {
    setCursorQuery(query);
    setCursor(0);
  }
  const groups = switcherGroups(tree, pinnedIds, query);
  const items = groups.flatMap((group) => group.items);
  const index = Math.min(cursor, Math.max(items.length - 1, 0));

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const anchor = anchorRef.current;
    if (!popup || !anchor) return;
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      popup.style.top = `${rect.bottom + 4}px`;
      popup.style.left = `${rect.left}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    const panel = anchor.closest("aside");
    if (panel) observer.observe(panel);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRef]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (popupRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [anchorRef, onClose]);

  return createPortal(
    <div
      ref={popupRef}
      role="dialog"
      aria-label="Выбор папки"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        } else if (event.key === "ArrowDown" && items.length > 0) {
          event.preventDefault();
          setCursor((index + 1) % items.length);
        } else if (event.key === "ArrowUp" && items.length > 0) {
          event.preventDefault();
          setCursor((index - 1 + items.length) % items.length);
        } else if (event.key === "Enter" && items[index]) {
          event.preventDefault();
          onPick(items[index].id);
        }
      }}
      className="fixed z-popover flex w-[300px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-[0_16px_40px_rgba(31,30,29,0.16)]"
    >
      <label className="flex h-10 items-center gap-2 border-b border-hover px-3">
        <Search
          aria-hidden
          className="size-[15px] shrink-0 text-subtle-foreground"
        />
        <span className="sr-only">Найти папку</span>
        <input
          value={query}
          autoFocus
          placeholder={FOLDER_SEARCH_PLACEHOLDER}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-edge focus-visible:outline-none"
        />
      </label>
      <div className="flex max-h-[420px] flex-col gap-px overflow-y-auto px-1.5 pt-1 pb-1.5">
        {groups.length === 0 ? (
          <p className="px-2.5 py-3.5 text-ui text-subtle-foreground">
            {FOLDER_SEARCH_EMPTY}
          </p>
        ) : (
          groups.map((group) => (
            <div key={group.title || "loose"} className="flex flex-col gap-px">
              <div className="flex items-center px-2 pt-2 pb-0.5 text-caption text-subtle-foreground">
                <span className="flex-1">{group.title}</span>
                {group.count ? (
                  <span className="text-edge">{group.count}</span>
                ) : null}
              </div>
              {group.items.map((item) => (
                <SwitcherRow
                  key={item.id}
                  item={item}
                  tree={tree}
                  current={item.id === currentId}
                  pinned={pinnedIds.has(item.id)}
                  onPick={() => onPick(item.id)}
                  onTogglePin={() => onTogglePin(item.id)}
                />
              ))}
            </div>
          ))
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-hover p-1.5">
        <button
          type="button"
          onClick={onNewFolder}
          className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-[9px] rounded-[7px] px-2 text-left text-ui text-foreground hover:bg-hover"
        >
          <Plus aria-hidden className="size-4 text-muted-foreground" />
          Новая папка
        </button>
        <span className="pr-2 text-meta whitespace-nowrap text-edge">
          <b className="font-semibold text-muted-foreground">↑↓</b>{" "}
          <b className="font-semibold text-muted-foreground">↵</b>
        </span>
      </div>
    </div>,
    document.body
  );
}

function SwitcherRow({
  item,
  tree,
  current,
  pinned,
  onPick,
  onTogglePin,
}: {
  item: SwitcherItem;
  tree: FolderTree;
  current: boolean;
  pinned: boolean;
  onPick: () => void;
  onTogglePin: () => void;
}) {
  const attention = attentionFor(tree, item.id);
  const tile = folderTile(item);
  return (
    <div className="group/frow relative flex items-center">
      <button
        type="button"
        aria-current={current ? "true" : undefined}
        onClick={onPick}
        className={cn(
          "flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-[9px] rounded-[7px] pr-[34px] pl-2 text-left text-ui text-foreground hover:bg-hover",
          current && "bg-separator"
        )}
      >
        {item.loose ? (
          <LooseMark />
        ) : (
          <span
            aria-hidden
            className={cn(
              "inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] text-[11px] font-semibold",
              tile.className
            )}
          >
            {tile.initial}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate">{item.name}</span>
        {attention.running && (
          <span
            aria-label="Работает"
            className="size-[11px] shrink-0 animate-spin-fast rounded-full border-[1.6px] border-accent-ring border-t-accent"
          />
        )}
        {attention.waiting > 0 && (
          <Tooltip>
            <TooltipTrigger
              render={<span />}
              aria-label={`Ждёт вас: ${attention.waiting}`}
              className="inline-flex items-center gap-[3px] text-caption text-warning-foreground"
            >
              <span className="size-[7px] rounded-full bg-warning" />
              {attention.waiting}
            </TooltipTrigger>
            <TooltipContent>Ждёт вас: {attention.waiting}</TooltipContent>
          </Tooltip>
        )}
        {attention.error && <ChatStatusIcon status="error" />}
        {attention.unread && !attention.waiting && !attention.error && (
          <span
            aria-label="Новое"
            className="size-[7px] shrink-0 rounded-full bg-unread"
          />
        )}
      </button>
      {!item.loose && (
        <button
          type="button"
          aria-label={pinned ? "Открепить" : "Закрепить"}
          aria-pressed={pinned}
          onClick={onTogglePin}
          className={cn(
            "absolute right-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] opacity-0 group-hover/frow:opacity-100 focus-visible:opacity-100",
            pinned && "opacity-100"
          )}
        >
          <Star
            aria-hidden
            className={cn(
              "size-[13px] stroke-[2.4]",
              pinned ? "fill-[#F5C065] text-warning" : "fill-none text-edge"
            )}
          />
        </button>
      )}
    </div>
  );
}

function FolderSettingsDialog({
  folder,
  autoComplete,
  onAutoComplete,
  onClose,
}: {
  folder: Folder;
  autoComplete: boolean;
  onAutoComplete: (on: boolean) => void;
  onClose: () => void;
}) {
  const { data: settings } = useSuspenseQuery(
    folderQueries.settings(folder.id)
  );
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const showToast = useToastStore((state) => state.showToast);
  const preset = presets.find((item) => item.id === settings.presetId);
  const renameEntry = useRenameEntry();
  const removeEntry = useRemoveEntry();
  const removeWithUndo = useRemoveWithUndo();
  const tile = folderTile(folder);
  const [draft, setDraft] = useState(folder.name);
  const [seenName, setSeenName] = useState(folder.name);
  if (folder.name !== seenName) {
    setSeenName(folder.name);
    setDraft(folder.name);
  }

  const commitName = () => {
    const next = draft.trim();
    if (next && next !== folder.name) renameEntry(folder.id, next);
    else setDraft(folder.name);
  };

  return (
    <div
      role="dialog"
      aria-label="Настройки папки"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      className="absolute top-11 left-2 z-30 flex w-[300px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-popover"
    >
      <div className="flex items-center gap-2.5 px-3 pt-3 pb-2.5">
        <span
          aria-hidden
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] text-heading font-semibold",
            tile.className
          )}
        >
          {tile.initial}
        </span>
        <input
          aria-label="Название папки"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-surface px-2.5 text-body font-medium text-foreground outline-none"
        />
      </div>
      <div className="flex flex-col px-1.5 pb-1.5">
        <div className="px-2 py-1 text-meta text-edge">
          Для всех чатов папки
        </div>
        <button
          type="button"
          onClick={() => showToast("Источники папки")}
          className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui hover:bg-chrome"
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-label-blue-soft text-label-blue">
            <FolderBookIcon />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Источники</span>
            <span className="truncate text-meta text-subtle-foreground">
              Теория, #вуз/методички, #препринт
            </span>
          </span>
          <ChevronRight aria-hidden className="size-3 stroke-[2.6] text-edge" />
        </button>
        <button
          type="button"
          onClick={() => showToast("Оркестратор папки")}
          className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui hover:bg-chrome"
        >
          <span
            aria-hidden
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] text-[11px] font-semibold"
            style={
              preset
                ? { background: preset.avatar.tint, color: preset.avatar.color }
                : undefined
            }
          >
            {preset?.initial ?? "А"}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Оркестратор</span>
            <span className="truncate text-meta text-subtle-foreground">
              {preset?.name ?? "Не выбран"}
            </span>
          </span>
          <ChevronRight aria-hidden className="size-3 stroke-[2.6] text-edge" />
        </button>
        <div className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-ui">
          <span className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground">
            <AutocompleteIcon />
          </span>
          <span className="min-w-0 flex-1">Автодополнение в документах</span>
          <Switch
            checked={autoComplete}
            onCheckedChange={onAutoComplete}
            aria-label="Автодополнение в документах"
            className="h-[18px] w-[30px] bg-input! [&_[data-slot=switch-thumb]]:size-3.5!"
          />
        </div>
        <div className="mx-0.5 my-1 h-px bg-hover" />
        <button
          type="button"
          onClick={() => {
            onClose();
            removeWithUndo({
              remove: () => removeEntry(folder.id),
              message: `Папка «${folder.name}» удалена`,
              screens: [
                ...listFolderChats(folder).map((chat) => routes.chat(chat.id)),
                ...listFolderDocuments(folder).map((document) =>
                  routes.document(document.id)
                ),
              ],
            });
          }}
          className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui text-danger-icon hover:bg-chrome"
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center">
            <Trash2 className="size-4" />
          </span>
          Удалить папку
        </button>
      </div>
    </div>
  );
}

function HeaderLooseMark() {
  return (
    <span
      aria-hidden
      className="inline-flex size-5 shrink-0 rounded-[5px] bg-hover"
    />
  );
}

function LooseMark() {
  return (
    <span
      aria-hidden
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] border border-dashed border-checkbox text-subtle-foreground"
    >
      <HomeChatIcon strokeWidth={2.6} className="size-3" />
    </span>
  );
}

function SubfolderIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-[15px] shrink-0 text-muted-foreground"
    >
      <path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z" />
    </svg>
  );
}

function FolderBookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <path d="M12 6.5C10.5 5 8.5 4.5 5 4.5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1c3.5 0 5.5.5 7 2 1.5-1.5 3.5-2 7-2a1 1 0 0 0 1-1v-12a1 1 0 0 0-1-1c-3.5 0-5.5.5-7 2z" />
      <path d="M12 6.5v14" />
    </svg>
  );
}

function AutocompleteIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.95}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4"
    >
      <path d="M4 7h11" />
      <path d="M4 12h7" />
      <path d="M15 12h5" strokeDasharray="1.5 3" />
      <path d="M4 17h5" strokeDasharray="1.5 3" />
    </svg>
  );
}
