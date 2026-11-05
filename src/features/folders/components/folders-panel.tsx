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

import { NodePropertiesIcon, SourcesIcon } from "@/components/icons";
import { useRenameField } from "@/components/sidebar/rename-field";
import {
  ContextMenu,
  type ContextMenuEntry,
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
  attentionFor,
  DOCUMENTS_EMPTY,
  documentRows,
  entryFolderName,
  filterByName,
  FOLDER_SEARCH_EMPTY,
  FOLDER_SEARCH_PLACEHOLDER,
  folderTile,
  groupChats,
  INITIAL_PINNED_FOLDERS,
  LOOSE_FOLDER_ID,
  LOOSE_FOLDER_NAME,
  otherFoldersNeedAttention,
  previewChats,
  SEARCH_EMPTY,
  SEARCH_EMPTY_IN_FOLDER,
  SEARCH_PLACEHOLDER_ALL,
  SEARCH_PLACEHOLDER_FOLDER,
  searchHits,
  type SwitcherItem,
  switcherGroups,
  toggleMember,
} from "@/features/folders/sidebar-model";
import { toStatusBadge } from "@/features/folders/status";
import {
  listFolderChats,
  listFolderDocuments,
  listRecentChats,
} from "@/features/folders/tree";
import {
  entryMenuTitle,
  useEntryMenu,
} from "@/features/folders/use-entry-menu";
import {
  HomeChatIcon,
  HomeDocumentIcon,
  HomeRunIcon,
} from "@/features/home/components/home-icons";
import { presetQueries } from "@/features/presets/api";
import { sourceQueries } from "@/features/sources/api";
import { describeSelection } from "@/features/sources/selection";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { getNow } from "@/lib/clock";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { FOLDER_SETTINGS } from "@/mocks/folders";
import { renameTarget } from "@/stores/rename";

const rowClassName =
  "flex h-[30px] w-full min-w-0 cursor-pointer items-center gap-[7px] rounded-md px-2 text-left text-ui text-foreground hover:bg-hover aria-[current=page]:bg-active";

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

  const [pinnedIds, setPinnedIds] = useState<ReadonlySet<string>>(
    () => new Set(INITIAL_PINNED_FOLDERS)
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
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scoped, setScoped] = useState(true);
  const [autoComplete, setAutoComplete] = useState<
    Readonly<Record<string, boolean>>
  >({});
  // У «Без папки» нет настроек: окно закрывается, кнопка не рисуется.
  if (loose && settingsOpen) setSettingsOpen(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setSwitcherOpen(false);
        setSettingsOpen(false);
        setSearchOpen(true);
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

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setScoped(true);
  };
  const pickFolder = (id: string) => {
    setOverrideId(id);
    setSwitcherOpen(false);
    closeSearch();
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
  const searching = query.trim() !== "";
  const visibleChats = filterByName(chats, scoped ? query : "");
  const preview = previewChats(visibleChats, shownLists.has(folderId));
  const groups = groupChats(preview.visible, getNow());
  const docs = folder
    ? documentRows(folder.entries, openSubs, scoped ? query : "")
    : [];
  const showChats = !searching || !scoped || preview.visible.length > 0;
  const showDocs = !loose && (!searching || !scoped || docs.length > 0);
  const nothingInFolder =
    searchOpen && scoped && searching && !showChats && !showDocs;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative z-30 flex h-12 shrink-0 items-center gap-0.5 px-2">
        <button
          ref={switcherAnchorRef}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={switcherOpen}
          aria-label={`Папка ${name}, сменить`}
          onClick={() => {
            setSettingsOpen(false);
            setSwitcherOpen((open) => !open);
          }}
          className={cn(
            "flex h-8 min-w-0 shrink cursor-pointer items-center gap-2 rounded-[7px] px-1.5 text-left text-foreground hover:bg-hover",
            switcherOpen && "bg-active hover:bg-active"
          )}
        >
          {loose ? (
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
        </button>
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
          active={searchOpen}
          aria-pressed={searchOpen}
          className={cn("[&_svg]:size-[18px]", loose && "ml-auto")}
          onClick={() => {
            setSwitcherOpen(false);
            setSettingsOpen(false);
            if (searchOpen) closeSearch();
            else setSearchOpen(true);
          }}
        >
          <Search />
        </IconButton>
      </div>

      {searchOpen && (
        <SearchRow
          query={query}
          scoped={scoped}
          folderName={name}
          tileClassName={tile.className}
          initial={loose ? "" : tile.initial}
          loose={loose}
          onQuery={setQuery}
          onUnscope={() => setScoped(false)}
          onClose={closeSearch}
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
        {searchOpen && !scoped ? (
          <EverywhereResults
            tree={tree}
            query={query}
            onPickFolder={pickFolder}
          />
        ) : nothingInFolder ? (
          <p className="px-3 py-[18px] text-body text-subtle-foreground">
            {SEARCH_EMPTY_IN_FOLDER}
          </p>
        ) : (
          <>
            {showChats && (
              <Section
                title="Чаты"
                open={searching || !closedSections.has(`${folderId}:chats`)}
                addLabel="Новый чат · Ctrl + N"
                addHref={newChatHref}
                onToggle={() => toggleSection(`${folderId}:chats`)}
              >
                {groups.map((group) => (
                  <div key={group.label} className="flex flex-col gap-px">
                    <div className="px-2 pt-1.5 pb-0.5 text-caption text-edge">
                      {group.label}
                    </div>
                    {group.chats.map((chat) => (
                      <ChatRow key={chat.id} chat={chat} />
                    ))}
                  </div>
                ))}
                {preview.moreLabel && (
                  <button
                    type="button"
                    onClick={() =>
                      setShownLists(
                        (current) =>
                          toggleMember(current, folderId, pathname).ids
                      )
                    }
                    className="h-7 cursor-pointer rounded-md pr-2 pl-[31px] text-left text-label text-subtle-foreground hover:bg-hover"
                  >
                    {preview.moreLabel}
                  </button>
                )}
              </Section>
            )}
            {showDocs && folder && (
              <Section
                title="Документы"
                open={searching || !closedSections.has(`${folderId}:docs`)}
                addLabel="Новый документ"
                className={showChats ? "mt-2.5" : undefined}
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
                      />
                    )
                  )
                )}
              </Section>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SearchRow({
  query,
  scoped,
  folderName,
  tileClassName,
  initial,
  loose,
  onQuery,
  onUnscope,
  onClose,
}: {
  query: string;
  scoped: boolean;
  folderName: string;
  tileClassName: string;
  initial: string;
  loose: boolean;
  onQuery: (value: string) => void;
  onUnscope: () => void;
  onClose: () => void;
}) {
  return (
    <div className="relative z-30 flex h-10 shrink-0 items-center gap-2 border-b border-separator px-3">
      <Search
        aria-hidden
        className="size-[15px] shrink-0 text-subtle-foreground"
      />
      {scoped && (
        <span className="inline-flex h-[26px] max-w-[46%] shrink-0 items-center gap-1.5 rounded-full bg-separator pr-1 pl-1 text-body font-medium">
          {loose ? (
            <LooseMark />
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
          <span className="truncate">{folderName}</span>
          <button
            type="button"
            aria-label="Искать во всех папках"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              onUnscope();
            }}
            className="inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-full text-subtle-foreground hover:text-foreground"
          >
            <X className="size-2.5 stroke-[3]" />
          </button>
        </span>
      )}
      <input
        value={query}
        autoFocus
        aria-label="Запрос"
        placeholder={
          scoped ? SEARCH_PLACEHOLDER_FOLDER : SEARCH_PLACEHOLDER_ALL
        }
        onChange={(event) => onQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
          if (event.key === "Backspace" && scoped && query === "") {
            event.preventDefault();
            onUnscope();
          }
        }}
        className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-edge focus-visible:outline-none"
      />
    </div>
  );
}

function EverywhereResults({
  tree,
  query,
  onPickFolder,
}: {
  tree: FolderTree;
  query: string;
  onPickFolder: (folderId: string) => void;
}) {
  const hits = searchHits(tree, query);
  if (!query.trim()) {
    const recent = listRecentChats(tree, 5);
    return (
      <div className="flex flex-col gap-px">
        <div className="px-2 pt-1.5 pb-0.5 text-caption text-edge">
          Недавнее
        </div>
        {recent.map((chat) => (
          <ChatRow
            key={chat.id}
            chat={chat}
            where={entryFolderName(tree, chat.id)}
          />
        ))}
      </div>
    );
  }
  const empty =
    hits.chats.length + hits.documents.length + hits.folders.length === 0;
  if (empty) {
    return (
      <p className="px-3 py-[18px] text-body text-subtle-foreground">
        {SEARCH_EMPTY}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-px">
      <HitGroup title="Чаты">
        {hits.chats.map(
          (hit) =>
            hit.kind === "chat" && (
              <ChatRow key={hit.chat.id} chat={hit.chat} where={hit.where} />
            )
        )}
      </HitGroup>
      <HitGroup title="Документы">
        {hits.documents.map(
          (hit) =>
            hit.kind === "document" && (
              <DocumentRow
                key={hit.document.id}
                document={hit.document}
                where={hit.where}
              />
            )
        )}
      </HitGroup>
      <HitGroup title="Папки">
        {hits.folders.map(
          (hit) =>
            hit.kind === "folder" && (
              <button
                key={hit.folder.id}
                type="button"
                onClick={() => onPickFolder(hit.folder.id)}
                className={rowClassName}
              >
                <SubfolderIcon />
                <span className="min-w-0 flex-1 truncate">
                  {hit.folder.name}
                </span>
              </button>
            )
        )}
      </HitGroup>
    </div>
  );
}

function HitGroup({ title, children }: { title: string; children: ReactNode }) {
  const list = Array.isArray(children) ? children : [children];
  if (list.every((child) => !child)) return null;
  return (
    <div className="flex flex-col gap-px">
      <div className="px-2 pt-1.5 pb-0.5 text-caption text-edge">{title}</div>
      {children}
    </div>
  );
}

function Section({
  title,
  open,
  addLabel,
  addHref,
  onToggle,
  className,
  children,
}: {
  title: string;
  open: boolean;
  addLabel: string;
  addHref?: ReturnType<typeof draftChatHref>;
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
          {...(addHref ? { render: <Link href={addHref} /> } : {})}
        >
          <Plus className="stroke-[2.25]" />
        </IconButton>
      </div>
      {open && children}
    </section>
  );
}

function ChatRow({ chat, where }: { chat: ChatEntry; where?: string }) {
  const href = routes.chat(chat.id);
  const current = usePathname() === href;
  const badge = toStatusBadge(chat);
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
  return (
    <RowShell entry={chat} selected={current}>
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
        {where && (
          <span className="shrink-0 text-caption text-edge">{where}</span>
        )}
        {badge && (
          <Tooltip>
            <TooltipTrigger
              render={<span />}
              aria-label={badge.tooltip}
              className="inline-flex group-hover/row:invisible"
            >
              <ChatStatusIcon status={badge.status} />
            </TooltipTrigger>
            <TooltipContent align="end">{badge.tooltip}</TooltipContent>
          </Tooltip>
        )}
      </Link>
    </RowShell>
  );
}

function DocumentRow({
  document,
  nested = false,
  where,
}: {
  document: DocumentEntry;
  nested?: boolean;
  where?: string;
}) {
  const href = routes.document(document.id);
  const current = usePathname() === href;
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
    <RowShell entry={document} selected={current}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        className={cn(rowClassName, nested && "pl-[30px]")}
      >
        {icon}
        <span className="min-w-0 flex-1 truncate">{document.name}</span>
        {where && (
          <span className="shrink-0 text-caption text-edge">{where}</span>
        )}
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
    <RowShell entry={folder}>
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
  entry,
  selected = false,
  children,
}: {
  entry: FolderEntry;
  selected?: boolean;
  children: ReactElement;
}) {
  const entries = useEntryMenu(entry);
  return (
    <div className="group/row relative">
      <ContextMenu title={entryMenuTitle(entry)} entries={entries}>
        {children}
      </ContextMenu>
      <Menu>
        <MenuTrigger
          aria-label={`Действия: ${entry.name}`}
          className={cn(
            "absolute top-1 right-1 z-10 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-[5px] text-muted-foreground opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100",
            selected ? "bg-active" : "hover:bg-hover"
          )}
        >
          <Ellipsis className="size-4" />
        </MenuTrigger>
        <MenuContent
          align="end"
          aria-label={`Действия: ${entry.name}`}
          className="w-[232px]"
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
        <span className="min-w-0 flex-1 truncate">{entry.label}</span>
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
        className={cn(entry.danger && "text-danger")}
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
  onClose,
}: {
  anchorRef: RefObject<HTMLButtonElement | null>;
  tree: FolderTree;
  currentId: string;
  pinnedIds: ReadonlySet<string>;
  onPick: (id: string) => void;
  onTogglePin: (id: string) => void;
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
      className="fixed z-popover flex w-[300px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-dialog"
    >
      <label className="flex h-10 items-center gap-2 border-b border-separator px-3">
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
              {group.title && (
                <div className="flex items-center px-2 pt-2 pb-0.5 text-caption text-subtle-foreground">
                  <span className="flex-1">{group.title}</span>
                  {group.count && (
                    <span className="text-edge">{group.count}</span>
                  )}
                </div>
              )}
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
      <div className="flex items-center gap-2 border-t border-separator p-1.5">
        <div className="flex h-8 min-w-0 flex-1 items-center gap-[9px] rounded-[7px] px-2 text-ui text-foreground">
          <Plus aria-hidden className="size-4 text-muted-foreground" />
          Новая папка
        </div>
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
              pinned ? "fill-warning text-warning" : "fill-none text-edge"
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
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const preset = presets.find((item) => item.id === settings.presetId);
  const sourcesLabel =
    describeSelection(settings.sources, scopes, sources) || "Вся библиотека";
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
        <div className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-label-blue-soft text-label-blue">
            <SourcesIcon className="size-3.5" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span>Источники</span>
            <span className="truncate text-meta text-subtle-foreground">
              {sourcesLabel}
            </span>
          </span>
        </div>
        <div className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui">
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
        </div>
        <div className="flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1.5 text-ui">
          <span className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground">
            <AutocompleteIcon />
          </span>
          <span className="min-w-0 flex-1">Автодополнение в документах</span>
          <Switch
            checked={autoComplete}
            onCheckedChange={onAutoComplete}
            aria-label="Автодополнение в документах"
          />
        </div>
        <div className="mx-0.5 my-1 h-px bg-separator" />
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
