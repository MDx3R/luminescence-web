"use client";

import {
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { ChevronDown, ChevronRight, Plus, Search, Star, X } from "lucide-react";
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
  type ContextMenuEntry,
  RowMenuGlyph,
} from "@/components/ui/context-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { IconButton, iconButtonVariants } from "@/components/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLinkItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { draftChatHref } from "@/features/chats/draft";
import { groupOrchestratorPresets } from "@/features/chats/preset-groups";
import {
  AGENT_EMOJI,
  AGENT_GLYPHS,
  AGENT_HUES,
  type AgentGlyph,
  type AgentIconDraft,
  type AgentIconKind,
  createdAgentFace,
  DEFAULT_AGENT_ICON,
  fieldsFromPreset,
  filterCreatePresets,
  iconLetters,
  iconModes,
} from "@/features/folders/agent-create";
import {
  folderQueries,
  useRemoveEntry,
  useRenameEntry,
  useUpdateFolderSettings,
} from "@/features/folders/api";
import { ChatStatusIcon } from "@/features/folders/components/chat-status-icon";
import {
  duplicateLocalDocument,
  insertLocalDocument,
  insertLocalFolder,
} from "@/features/folders/local-entries";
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
  isLocalDocument,
  LOOSE_FOLDER_ID,
  LOOSE_FOLDER_NAME,
  nextFolderChatName,
  otherFoldersNeedAttention,
  paletteGroups,
  pickRow,
  type CurrentRow,
  type RowPick,
  resolveCurrentRow,
  rowIsCurrent,
  settleRowPick,
  sidebarTitle,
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
  findFolder,
  listAncestors,
  listFolderChats,
  listFolderDocuments,
} from "@/features/folders/tree";
import { useEntryMenu } from "@/features/folders/use-entry-menu";
import {
  HomeChatIcon,
  HomeDocumentIcon,
  HomeRunIcon,
  HomeSparkIcon,
} from "@/features/home/components/home-icons";
import {
  presetQueries,
  useAddPreset,
  useUpdatePreset,
} from "@/features/presets/api";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";
import {
  DEFAULT_ASSISTANT_CONFIG,
  PRESET_CATEGORIES,
  type PresetCategory,
  presetOrDefault,
} from "@/features/presets/model";
import {
  SourcePickerPopup,
  useSelectionSummary,
} from "@/features/sources/components/source-picker";
import type { SourceSelection } from "@/features/sources/model";
import {
  clearSelection,
  toggleSelectionItem,
} from "@/features/sources/selection";
import { useRemoveWithUndo } from "@/features/workspace/use-remove-with-undo";
import { getNow } from "@/lib/clock";
import { formatCount } from "@/lib/plural";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { DOCUMENT_FORMS } from "@/lib/word-forms";
import { FOLDER_SETTINGS } from "@/mocks/folders";
import { renameTarget, useRenameStore } from "@/stores/rename";
import { useToastStore } from "@/stores/toast";
import { useWorkspaceStore } from "@/stores/workspace";

const rowClassName =
  "flex h-[30px] w-full min-w-0 cursor-pointer items-center gap-[7px] rounded-md px-2 text-left text-ui text-foreground hover:bg-hover aria-[current=page]:bg-active data-[menu=true]:bg-active";

/** Правый клик по подложке меню закрывает его и имя не пишет. */
function menuBackdropSaves(reason: string, event: Event): boolean {
  if (reason !== "outside-press") return false;
  return !("button" in event && event.button === 2);
}

type FolderAgent = {
  id: string;
  name: string;
  kind?: AgentIconKind;
  glyph: AgentGlyph;
  emoji?: string;
  letters?: string;
  tint: string;
  hue: string;
  category?: string;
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

  const toggleSidebar = useWorkspaceStore((state) => state.toggleSidebar);
  const showToast = useToastStore((state) => state.showToast);
  const queryClient = useQueryClient();
  const addPreset = useAddPreset();
  const updatePreset = useUpdatePreset();
  const [editFolderName, setEditFolderName] = useState(false);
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
  const addFolderChatRef = useRef<() => void>(() => {});
  const folderChatSerial = useRef(0);
  const folderChatCounts = useRef<Record<string, number>>({});
  const [extraChats, setExtraChats] = useState<
    Readonly<Record<string, ChatEntry[]>>
  >({});
  // Имя строки отдельно от id: переименование не снимает заливку и не ставит её заново.
  const [titles, setTitles] = useState<Readonly<Record<string, string>>>({});
  const [agents, setAgents] =
    useState<Readonly<Record<string, FolderAgent[]>>>(SEED_AGENTS);
  // Клик пишет одну строку. Чужой адрес отбрасывается до отрисовки, поэтому
  // открытая сущность красится в том же кадре, без эффекта маршрута.
  const [rowPick, setRowPick] = useState<RowPick | null>(null);
  const settledPick = settleRowPick(pathname, rowPick);
  if (settledPick !== rowPick) setRowPick(settledPick);
  const currentRow = resolveCurrentRow(pathname, settledPick);
  const choose = (kind: CurrentRow["kind"], id: string) => {
    setRowPick(pickRow(pathname, kind, id));
  };
  const [autoComplete, setAutoComplete] = useState<
    Readonly<Record<string, boolean>>
  >({});
  const closeSettings = () => {
    setSettingsOpen(false);
    setEditFolderName(false);
  };
  // У «Без папки» нет настроек: окно закрывается, кнопка не рисуется.
  if (loose && settingsOpen) closeSettings();

  const closePalette = () => {
    setPaletteOpen(false);
    setPaletteQuery("");
    setPaletteScoped(true);
    setPaletteIndex(0);
  };
  const openPalette = () => {
    setSwitcherOpen(false);
    closeSettings();
    setPaletteOpen(true);
    setPaletteIndex(0);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setSwitcherOpen(false);
        closeSettings();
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
        addFolderChatRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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
    const first = nextChats[0];
    if (first) choose("chat", first.id);
    else setRowPick(null);
  };
  const createFolder = () => {
    const created = insertLocalFolder(queryClient);
    closePalette();
    setSwitcherOpen(false);
    if (!created) return;
    setOverrideId(created.id);
    setRowPick(null);
    setSettingsOpen(true);
    setEditFolderName(true);
    showToast("Новая папка создана · переименуйте её");
  };
  const runCommand = (id: PaletteCommandId) => {
    closePalette();
    if (id === "new-chat") addFolderChatRef.current();
    else if (id === "switch-folder") setSwitcherOpen(true);
    else if (id === "folder-settings" && folder) setSettingsOpen(true);
    else if (id === "collapse") toggleSidebar();
    else if (id === "new-folder") createFolder();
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
      choose("chat", item.id);
      router.push(routes.chat(item.id));
      return;
    }
    choose("document", item.id);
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
  const folderChats = loose
    ? tree.looseChats
    : folder
      ? listFolderChats(folder)
      : [];
  const chats = [...(extraChats[folderId] ?? []), ...folderChats];
  const titled = <Entry extends { id: string; name: string }>(entry: Entry) => {
    const title = sidebarTitle(titles, entry.id, entry.name);
    return title === entry.name ? entry : { ...entry, name: title };
  };
  const rememberTitle = (id: string, next: string) =>
    setTitles((current) => ({ ...current, [id]: next }));
  const revealDocuments = (parentId: string) => {
    setClosedSections((current) => {
      const key = `${folderId}:docs`;
      if (!current.has(key)) return current;
      const next = new Set(current);
      next.delete(key);
      return next;
    });
    if (parentId === folderId) return;
    setOpenSubs((current) => {
      if (current.has(parentId)) return current;
      const next = new Set(current);
      next.add(parentId);
      return next;
    });
  };
  const addDocument = (parentId: string, parentName: string) => {
    const currentTree = queryClient.getQueryData(folderQueries.tree().queryKey);
    const parent = currentTree && findFolder(currentTree, parentId);
    if (!parent) return;
    const names = parent.entries.flatMap((item) =>
      item.kind === "document" ? [sidebarTitle(titles, item.id, item.name)] : []
    );
    const document = insertLocalDocument(queryClient, parentId, names);
    if (!document) return;
    revealDocuments(parentId);
    choose("document", document.id);
    showToast(`Новый документ в «${parentName}»`);
  };
  const duplicateDocument = (document: DocumentEntry) => {
    void duplicateLocalDocument(queryClient, document).then((copy) => {
      if (!copy) return;
      const currentTree = queryClient.getQueryData(
        folderQueries.tree().queryKey
      );
      const parentId = currentTree
        ? listAncestors(currentTree, copy.id).at(-1)?.id
        : undefined;
      if (parentId) revealDocuments(parentId);
      choose("document", copy.id);
      showToast(`Создана копия «${document.name}»`);
    });
  };
  const saveAgentToMine = (agent: FolderAgent) => {
    const id = `saved-agent:${agent.id}`;
    const saved = {
      id,
      name: agent.name,
      role: "Агент папки",
      initial: agent.name.trim().charAt(0).toUpperCase() || "А",
      avatar: { color: agent.hue, tint: agent.tint },
      category: presetCategory(agent.category),
      model: "auto" as const,
      config: DEFAULT_ASSISTANT_CONFIG,
      isNew: true,
    };
    const presets = queryClient.getQueryData(presetQueries.list().queryKey);
    if (presets?.some((item) => item.id === id)) {
      updatePreset(id, (current) => ({
        ...current,
        name: saved.name,
        initial: saved.initial,
        avatar: saved.avatar,
      }));
    } else {
      addPreset(saved);
    }
    showToast(`«${agent.name}» сохранён в Мои агенты`);
  };
  const addFolderChat = () => {
    const count = folderChatCounts.current[folderId] ?? 0;
    folderChatCounts.current[folderId] = count + 1;
    const chat: ChatEntry = {
      kind: "chat",
      id: `folder-chat:${folderId}:${folderChatSerial.current++}`,
      name: nextFolderChatName(count),
      lastActivityAt: getNow(),
    };
    setExtraChats((current) => ({
      ...current,
      [folderId]: [chat, ...(current[folderId] ?? [])],
    }));
    choose("chat", chat.id);
    setClosedSections((current) => {
      const key = `${folderId}:chats`;
      if (!current.has(key)) return current;
      const next = new Set(current);
      next.delete(key);
      return next;
    });
    showToast(`Новый чат в «${folder?.name ?? LOOSE_FOLDER_NAME}»`);
  };
  useEffect(() => {
    addFolderChatRef.current = addFolderChat;
  });
  const removeExtraChat = (id: string): (() => void) | null => {
    const list = extraChats[folderId] ?? [];
    const index = list.findIndex((chat) => chat.id === id);
    const snapshot = list[index];
    if (!snapshot) return null;
    setExtraChats((current) => ({
      ...current,
      [folderId]: (current[folderId] ?? []).filter((chat) => chat.id !== id),
    }));
    return () =>
      setExtraChats((current) => {
        const next = [...(current[folderId] ?? [])];
        if (next.some((chat) => chat.id === id)) return current;
        next.splice(Math.min(index, next.length), 0, snapshot);
        return { ...current, [folderId]: next };
      });
  };
  const preview = previewChats(chats, shownLists.has(folderId), chatPins);
  const groups = groupChats(preview.visible, getNow(), chatPins);
  const docs = folder ? documentRows(folder.entries, openSubs, "") : [];
  const folderAgents = loose ? [] : (agents[folderId] ?? []);
  const [createAgentOpen, setCreateAgentOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const createAgent = (agent: FolderAgent) => {
    setAgents((current) => ({
      ...current,
      [folderId]: [...(current[folderId] ?? []), agent],
    }));
    setClosedSections((current) => {
      const next = new Set(current);
      next.delete(`${folderId}:agents`);
      return next;
    });
    choose("agent", agent.id);
    setCreateAgentOpen(false);
    showToast(`Агент «${agent.name}» создан`);
  };

  return (
    <div ref={panelRef} className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative z-30 flex h-12 shrink-0 items-center gap-0.5 px-2">
        <FolderChip
          anchorRef={switcherAnchorRef}
          open={switcherOpen}
          label={`Папка ${name}, сменить`}
          onClick={() => {
            closeSettings();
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
            closeSettings();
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
          onNewFolder={createFolder}
          onClose={() => setSwitcherOpen(false)}
        />
      )}
      {settingsOpen && folder && (
        <Suspense fallback={null}>
          <FolderSettingsDialog
            anchorRef={panelRef}
            folder={folder}
            autoComplete={autoComplete[folder.id] !== false}
            autoFocusName={editFolderName}
            onAutoComplete={(on) =>
              setAutoComplete((current) => ({ ...current, [folder.id]: on }))
            }
            onClose={() => closeSettings()}
          />
        </Suspense>
      )}

      <div className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto px-2 pt-0.5 pb-4">
        {!loose && (
          <Section
            title="Агенты"
            open={!closedSections.has(`${folderId}:agents`)}
            addLabel="Новый агент"
            onAdd={() => setCreateAgentOpen(true)}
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
                  selected={rowIsCurrent(currentRow, "agent", agent.id)}
                  onPick={() => choose("agent", agent.id)}
                  onRename={(next) =>
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).map((item) =>
                        item.id === agent.id ? { ...item, name: next } : item
                      ),
                    }))
                  }
                  onDuplicate={() => {
                    const copy: FolderAgent = {
                      ...agent,
                      id: `${agent.id}-copy-${folderAgents.length}`,
                      name: `${agent.name} (копия)`,
                    };
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).flatMap((item) =>
                        item.id === agent.id ? [item, copy] : [item]
                      ),
                    }));
                    choose("agent", copy.id);
                    showToast("Создана копия · память не копируется");
                  }}
                  onDelete={() => {
                    const removed = agent;
                    const index = folderAgents.findIndex(
                      (item) => item.id === removed.id
                    );
                    setAgents((current) => ({
                      ...current,
                      [folderId]: (current[folderId] ?? []).filter(
                        (item) => item.id !== removed.id
                      ),
                    }));
                    if (rowIsCurrent(currentRow, "agent", removed.id)) {
                      setRowPick(null);
                    }
                    showToast(`Агент «${removed.name}» удалён`, {
                      label: "Отменить",
                      onSelect: () =>
                        setAgents((current) => {
                          const list = current[folderId] ?? [];
                          if (list.some((item) => item.id === removed.id)) {
                            return current;
                          }
                          const next = [...list];
                          next.splice(
                            index < 0
                              ? next.length
                              : Math.min(index, next.length),
                            0,
                            removed
                          );
                          return { ...current, [folderId]: next };
                        }),
                    });
                  }}
                  onChat={() => {
                    setRowPick(null);
                    router.push(newChatHref);
                  }}
                  onSave={() => saveAgentToMine(agent)}
                />
              ))
            )}
          </Section>
        )}
        <Section
          title="Чаты"
          open={!closedSections.has(`${folderId}:chats`)}
          addLabel="Новый чат · Ctrl + N"
          className={loose ? undefined : "mt-2.5"}
          onAdd={addFolderChat}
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
                  chat={titled(chat)}
                  current={rowIsCurrent(currentRow, "chat", chat.id)}
                  pinned={chatPins.has(chat.id)}
                  onSelect={() => choose("chat", chat.id)}
                  folderId={loose ? LOOSE_FOLDER_ID : folderId}
                  folderName={name}
                  onPin={() =>
                    setChatPins(
                      (current) => toggleMember(current, chat.id, pathname).ids
                    )
                  }
                  onMove={() => {
                    closeSettings();
                    setSwitcherOpen(true);
                  }}
                  onRename={rememberTitle}
                  onRemove={
                    chat.id.startsWith("folder-chat:")
                      ? () => removeExtraChat(chat.id)
                      : undefined
                  }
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
            onAdd={() => addDocument(folder.id, name)}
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
                    folder={titled(row.folder)}
                    open={row.open}
                    count={row.count}
                    onToggle={() => toggleSub(row.folder.id)}
                    onRename={rememberTitle}
                    onNewDocument={() =>
                      addDocument(
                        row.folder.id,
                        sidebarTitle(titles, row.folder.id, row.folder.name)
                      )
                    }
                  />
                ) : (
                  <DocumentRow
                    key={row.document.id}
                    document={titled(row.document)}
                    nested={row.nested}
                    current={rowIsCurrent(
                      currentRow,
                      "document",
                      row.document.id
                    )}
                    onSelect={() => choose("document", row.document.id)}
                    onOpenWithChat={() => choose("document", row.document.id)}
                    onRename={rememberTitle}
                    onDuplicate={() => duplicateDocument(titled(row.document))}
                    folderId={folder.id}
                    folderName={name}
                  />
                )
              )
            )}
          </Section>
        )}
      </div>
      {createAgentOpen && (
        <AgentCreateDialog
          onClose={() => setCreateAgentOpen(false)}
          onCreate={createAgent}
        />
      )}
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
        className="fixed top-24 left-1/2 z-[41] flex max-h-[calc(100dvh-6rem-1.5rem)] w-[640px] max-w-[calc(100vw-32px)] -translate-x-1/2 flex-col overflow-hidden rounded-xl bg-surface shadow-[0_0_0_1px_rgba(31,30,29,0.06),0_24px_60px_rgba(31,30,29,0.20)]"
      >
        <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-separator pr-3.5 pl-[18px]">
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
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label="Очистить и закрыть"
                  onClick={() => {
                    if (query) onQuery("");
                    else onClose();
                  }}
                  className={iconButtonVariants({ size: "md" })}
                >
                  <X className="size-4" />
                </button>
              }
            />
            <TooltipContent side="bottom" align="end">
              Очистить · Esc
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="min-h-0 overflow-y-auto px-2 pt-1.5 pb-2">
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
        <div className="flex h-[34px] shrink-0 items-center justify-center gap-[18px] text-label text-edge">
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
  const commitRename = () => {
    if (!editing) return;
    const next = draft.trim();
    if (next) onRename(next);
    setEditing(false);
  };
  return (
    <RowShell
      name={agent.name}
      entries={entries}
      menuPaints={false}
      onMenuBackdrop={commitRename}
    >
      <button
        type="button"
        aria-current={selected ? "page" : undefined}
        onClick={() => {
          if (editing) return;
          onPick();
        }}
        className={rowClassName}
      >
        <AgentTile agent={agent} />
        {editing ? (
          <input
            value={draft}
            aria-label="Новое название"
            onChange={(event) => setDraft(event.target.value)}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitRename();
              } else if (event.key === "Escape") {
                event.preventDefault();
                setEditing(false);
              }
            }}
            className="-mx-1 h-[22px] min-w-0 flex-1 rounded-[5px] border border-accent bg-surface px-1 text-ui outline-none"
          />
        ) : (
          <span className="min-w-0 flex-1 truncate">{agent.name}</span>
        )}
      </button>
    </RowShell>
  );
}

function AgentFace({
  name,
  kind,
  glyph,
  emoji = "📚",
  letters = "",
  tint,
  hue,
  variant,
}: {
  name: string;
  kind: AgentIconKind;
  glyph: AgentGlyph;
  emoji?: string;
  letters?: string;
  tint: string;
  hue: string;
  variant: "row" | "create";
}) {
  const create = variant === "create";
  const mark =
    kind === "letter" ? (
      iconLetters(letters, name)
    ) : kind === "emoji" ? (
      <span
        className={
          create ? "text-[20px] leading-none" : "text-[12px] leading-none"
        }
      >
        {emoji}
      </span>
    ) : (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={create ? 1.75 : 2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
        className={create ? "size-[18px]" : "size-3"}
      >
        <path d={AGENT_GLYPHS[glyph][1]} />
      </svg>
    );
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden font-semibold tracking-[-0.01em]",
        create
          ? "size-9 rounded-[10px] text-[15px]"
          : "size-[18px] rounded-[5px] text-[10px]"
      )}
      style={{ background: tint, color: hue }}
    >
      {mark}
    </span>
  );
}

function AgentTile({ agent }: { agent: FolderAgent }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      <AgentFace
        name={agent.name}
        kind={agent.kind ?? "glyph"}
        glyph={agent.glyph}
        emoji={agent.emoji}
        letters={agent.letters}
        tint={agent.tint}
        hue={agent.hue}
        variant="row"
      />
    </span>
  );
}

function Section({
  title,
  open,
  addLabel,
  onAdd,
  onToggle,
  className,
  children,
}: {
  title: string;
  open: boolean;
  addLabel: string;
  onAdd?: () => void;
  onToggle: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-px", className)}>
      <div className="group/sec flex h-7 items-center gap-1 pr-0.5 pl-2">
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
  onSelect,
  onPin,
  onMove,
  onRename,
  onRemove,
  folderId,
  folderName,
}: {
  chat: ChatEntry;
  current?: boolean;
  pinned?: boolean;
  onSelect?: () => void;
  onPin?: () => void;
  onMove?: () => void;
  onRename: (id: string, name: string) => void;
  onRemove?: () => (() => void) | null;
  folderId?: string;
  folderName?: string;
}) {
  const href = routes.chat(chat.id);
  const entries = useEntryMenu(chat, {
    pinned,
    onPin,
    onMove,
    onRemove,
    folderId,
    folderName,
  });
  const renameField = useRenameSlot(chat, "Новое название", onRename);
  const Icon = chat.startedFromGraph ? HomeRunIcon : HomeChatIcon;
  const statusLabel = chat.status ? sidebarStatusLabel(chat.status) : null;
  return (
    <RowShell name={chat.name} entries={entries} selected={current}>
      <Link
        href={href}
        aria-current={current ? "page" : undefined}
        onClick={(event) => {
          if (renameField) {
            event.preventDefault();
            return;
          }
          onSelect?.();
        }}
        className={rowClassName}
      >
        <Icon
          strokeWidth={1.95}
          className="size-4 shrink-0 text-muted-foreground"
        />
        {renameField ?? (
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              chat.status === "unread" && "font-semibold"
            )}
          >
            {chat.name}
          </span>
        )}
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
  onSelect,
  onOpenWithChat,
  onRename,
  onDuplicate,
  folderId,
  folderName,
}: {
  document: DocumentEntry;
  nested?: boolean;
  current?: boolean;
  onSelect?: () => void;
  onOpenWithChat?: () => void;
  onRename: (id: string, name: string) => void;
  onDuplicate?: () => void;
  folderId?: string;
  folderName?: string;
}) {
  const href = routes.document(document.id);
  const entries = useEntryMenu(document, {
    onOpenWithChat,
    onDuplicate,
    folderId,
    folderName,
  });
  const renameField = useRenameSlot(document, "Новое название", onRename);
  const local = isLocalDocument(document.id);
  const className = cn(rowClassName, nested && "pl-[30px]");
  const body = (
    <>
      <HomeDocumentIcon
        strokeWidth={1.95}
        className="size-4 shrink-0 text-muted-foreground"
      />
      {renameField ?? (
        <span className="min-w-0 flex-1 truncate">{document.name}</span>
      )}
    </>
  );
  return (
    <RowShell name={document.name} entries={entries} selected={current}>
      {local ? (
        <button
          type="button"
          aria-current={current ? "page" : undefined}
          onClick={() => {
            if (renameField) return;
            onSelect?.();
          }}
          className={className}
        >
          {body}
        </button>
      ) : (
        <Link
          href={href}
          aria-current={current ? "page" : undefined}
          onClick={(event) => {
            if (renameField) {
              event.preventDefault();
              return;
            }
            onSelect?.();
          }}
          className={className}
        >
          {body}
        </Link>
      )}
    </RowShell>
  );
}

function SubfolderRow({
  folder,
  open,
  count,
  onToggle,
  onRename,
  onNewDocument,
}: {
  folder: Folder;
  open: boolean;
  count: number;
  onToggle: () => void;
  onRename: (id: string, name: string) => void;
  onNewDocument?: () => void;
}) {
  const entries = useEntryMenu(folder, { onNewDocument });
  const renameField = useRenameSlot(folder, "Новое название", onRename);
  return (
    <RowShell name={folder.name} entries={entries} menuPaints={false}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          if (renameField) return;
          onToggle();
        }}
        className={rowClassName}
      >
        <ChevronRight
          aria-hidden
          className={cn(
            "size-3.5 shrink-0 stroke-[2.25] text-subtle-foreground",
            open && "rotate-90"
          )}
        />
        <SubfolderIcon />
        {renameField ?? (
          <span className="min-w-0 flex-1 truncate">{folder.name}</span>
        )}
        {!open && (
          <span className="text-caption text-edge group-hover/row:invisible">
            {count}
          </span>
        )}
      </button>
    </RowShell>
  );
}

function RowShell({
  name,
  entries,
  selected = false,
  menuPaints = true,
  onMenuBackdrop,
  children,
}: {
  name: string;
  entries: ContextMenuEntry[];
  selected?: boolean;
  /**
   * Меню не красит строку целиком. У агента подложка только от выбора,
   * у подпапки строка остаётся прозрачной, а «…» красится отдельно.
   */
  menuPaints?: boolean;
  /** Клик по подложке меню, когда у строки свой черновик, не из общего поля. */
  onMenuBackdrop?: () => void;
  children: ReactElement<{ className?: string; "data-menu"?: "true" }>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const paint = menuOpen && menuPaints;
  const row = cloneElement(children, {
    "data-menu": paint ? "true" : undefined,
    className: cn(children.props.className, paint && "bg-active"),
  });
  return (
    <div
      className="group/row relative"
      onContextMenu={(event) => {
        event.preventDefault();
        setMenuOpen(true);
      }}
    >
      {row}
      <Menu
        open={menuOpen}
        onOpenChange={(open, details) => {
          if (!open && menuBackdropSaves(details.reason, details.event)) {
            useRenameStore.getState().commit();
            onMenuBackdrop?.();
          }
          setMenuOpen(open);
        }}
      >
        <Tooltip>
          <TooltipTrigger
            render={
              <MenuTrigger
                aria-label={`Действия: ${name}`}
                className={cn(
                  "absolute top-1 right-1 z-10 inline-flex size-[22px] cursor-pointer items-center justify-center rounded-[5px] text-muted-foreground opacity-0 group-hover/row:opacity-100 hover:text-foreground focus-visible:opacity-100 aria-expanded:opacity-100",
                  // st.open строки или открытое меню. Выбор агента сюда не входит:
                  // у агента open пустой, поэтому закрытое меню остаётся цветом наведения.
                  selected || menuOpen ? "bg-active" : "bg-hover"
                )}
              >
                <RowDots />
              </MenuTrigger>
            }
          />
          <TooltipContent side="bottom" align="end">
            Действия
          </TooltipContent>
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

function RowDots() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-4">
      <circle cx="6" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18" cy="12" r="1.6" />
    </svg>
  );
}

function EntryMenuItems({ entries }: { entries: ContextMenuEntry[] }) {
  return entries.map((entry) => {
    if (entry.kind === "separator") {
      return <MenuSeparator key={entry.id} className="bg-border" />;
    }
    const danger = entry.kind === "action" && entry.danger;
    const label = (
      <>
        {entry.icon && (
          <span className={danger ? undefined : "text-muted-foreground"}>
            <RowMenuGlyph name={entry.icon} />
          </span>
        )}
        <span
          className={cn(
            "min-w-0 flex-1 truncate",
            danger ? undefined : "text-foreground"
          )}
        >
          {entry.label}
        </span>
        {entry.shortcut && (
          <kbd className="ml-auto inline-flex h-[18px] items-center rounded-full bg-hover px-[7px] text-[11px] font-medium text-muted-foreground">
            {entry.shortcut}
          </kbd>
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

function useRenameSlot(
  entry: FolderEntry,
  label: string,
  onRename: (id: string, name: string) => void
): ReactNode {
  return useRenameField({
    target: renameTarget(entry.kind, entry.id),
    name: entry.name,
    label,
    onRename: (name) => onRename(entry.id, name),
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
          className="size-[15px] shrink-0 stroke-[2.1] text-subtle-foreground"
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
          <span className="inline-flex size-5 items-center justify-center text-muted-foreground">
            <Plus aria-hidden className="size-4" />
          </span>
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
          "flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-[9px] rounded-[7px] pr-[34px] pl-2 text-left text-ui text-foreground",
          current ? "bg-separator hover:bg-separator" : "hover:bg-hover"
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
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label={pinned ? "Открепить" : "Закрепить"}
                aria-pressed={pinned}
                onClick={onTogglePin}
                className={cn(
                  "absolute right-1 inline-flex size-6 cursor-pointer items-center justify-center rounded-[5px] opacity-0 group-hover/frow:opacity-100 hover:bg-hover focus-visible:opacity-100",
                  pinned && "opacity-100"
                )}
              >
                <Star
                  aria-hidden
                  className={cn(
                    "size-[13px] stroke-[2.4]",
                    pinned
                      ? "fill-[#F5C065] text-warning"
                      : "fill-none text-edge"
                  )}
                />
              </button>
            }
          />
          <TooltipContent side="bottom" align="end">
            {pinned ? "Открепить" : "Закрепить"}
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

const settingsRowClass =
  "flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui text-foreground hover:bg-chrome";

function presetCategory(value: string | undefined): PresetCategory {
  return PRESET_CATEGORIES.find((category) => category === value) ?? "Общие";
}

function FolderSourcesButton({
  folderId,
  selection,
  documentCount,
}: {
  folderId: string;
  selection: SourceSelection;
  documentCount: number;
}) {
  const update = useUpdateFolderSettings(folderId);
  const summary = useSelectionSummary(selection);
  const setSources = (sources: SourceSelection) =>
    update((current) => ({ ...current, sources }));
  return (
    <Popover>
      <PopoverTrigger className={settingsRowClass}>
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-label-blue-soft text-label-blue">
          <FolderBookIcon />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span>Источники</span>
          <span className="truncate text-meta text-subtle-foreground">
            {summary.library ? "Все источники" : summary.label}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-3 stroke-[2.6] text-edge" />
      </PopoverTrigger>
      <SourcePickerPopup
        side="bottom"
        align="start"
        title="Источники папки"
        subtitle="для всех чатов папки"
        libraryModeLabel="Все источники"
        clearLabel="Сбросить"
        notice={
          <p className="border-b border-separator px-3 py-2 text-meta text-muted-foreground">
            Документы самой папки ассистенты видят всегда:{" "}
            {formatCount(documentCount, DOCUMENT_FORMS)}
          </p>
        }
        selection={selection}
        onModeChange={(mode) => setSources({ ...selection, mode })}
        onToggle={(item) => setSources(toggleSelectionItem(selection, item))}
        onClear={() => setSources(clearSelection(selection))}
      />
    </Popover>
  );
}

function FolderOrchestratorButton({
  folderId,
  presetId,
}: {
  folderId: string;
  presetId: string;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presetOrDefault(presets, presetId);
  const update = useUpdateFolderSettings(folderId);
  const showToast = useToastStore((state) => state.showToast);
  const [query, setQuery] = useState("");
  const groups = groupOrchestratorPresets(presets, preset.id, query);
  return (
    <Menu
      onOpenChange={(open) => {
        if (!open) setQuery("");
      }}
    >
      <MenuTrigger className={settingsRowClass}>
        <span
          aria-hidden
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] text-[11px] font-semibold"
          style={{ background: preset.avatar.tint, color: preset.avatar.color }}
        >
          {preset.initial}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span>Оркестратор</span>
          <span className="truncate text-meta text-subtle-foreground">
            {preset.name}
          </span>
        </span>
        <ChevronRight aria-hidden className="size-3 stroke-[2.6] text-edge" />
      </MenuTrigger>
      <MenuContent
        side="bottom"
        align="start"
        aria-label="Оркестратор папки"
        className="w-80 p-0"
      >
        <label className="flex h-10 shrink-0 items-center gap-2 border-b border-separator px-3 text-subtle-foreground">
          <Search aria-hidden className="size-4 shrink-0 stroke-[1.95]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Escape") event.stopPropagation();
            }}
            placeholder="Найти агента"
            aria-label="Поиск агента"
            className="min-w-0 flex-1 bg-transparent text-body text-foreground outline-none placeholder:text-edge focus-visible:outline-none"
          />
        </label>
        <div className="max-h-80 overflow-y-auto px-1.5 pt-0.5 pb-1.5">
          <PresetRadioItems
            value={preset.id}
            groups={groups}
            onSelect={(next) => {
              update((current) => ({ ...current, presetId: next.id }));
              showToast(
                `Оркестратор папки — «${next.name}» · в чатах без своего оркестратора`
              );
            }}
          />
        </div>
      </MenuContent>
    </Menu>
  );
}

function FolderSettingsDialog({
  anchorRef,
  folder,
  autoComplete,
  autoFocusName,
  onAutoComplete,
  onClose,
}: {
  anchorRef: RefObject<HTMLElement | null>;
  folder: Folder;
  autoComplete: boolean;
  autoFocusName: boolean;
  onAutoComplete: (on: boolean) => void;
  onClose: () => void;
}) {
  const { data: settings } = useSuspenseQuery(
    folderQueries.settings(folder.id)
  );
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presetOrDefault(presets, settings.presetId);
  const renameEntry = useRenameEntry();
  const removeEntry = useRemoveEntry();
  const removeWithUndo = useRemoveWithUndo();
  const tile = folderTile(folder);
  const [draft, setDraft] = useState(folder.name);
  const [seenName, setSeenName] = useState(folder.name);
  const popupRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  if (folder.name !== seenName) {
    setSeenName(folder.name);
    setDraft(folder.name);
  }

  const commitName = () => {
    const next = draft.trim();
    if (next && next !== folder.name) renameEntry(folder.id, next);
    else setDraft(folder.name);
  };

  useEffect(() => {
    if (!autoFocusName) return;
    nameRef.current?.focus();
    nameRef.current?.select();
  }, [autoFocusName]);

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const anchor = anchorRef.current;
    if (!popup || !anchor) return;
    const place = () => {
      const rect = anchor.getBoundingClientRect();
      popup.style.top = `${rect.top + 44}px`;
      popup.style.left = `${rect.left + 8}px`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(anchor);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchorRef]);

  return createPortal(
    <div
      ref={popupRef}
      role="dialog"
      aria-label="Настройки папки"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      className="fixed z-popover flex w-[300px] flex-col overflow-hidden rounded-xl border border-border-strong bg-surface shadow-popover"
    >
      <div className="flex items-center gap-2.5 px-3 pt-3 pb-2.5">
        <span
          aria-hidden
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] text-[14px] font-semibold",
            tile.className
          )}
        >
          {tile.initial}
        </span>
        <input
          ref={nameRef}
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
        <FolderSourcesButton
          folderId={folder.id}
          selection={settings.sources}
          documentCount={listFolderDocuments(folder).length}
        />
        <FolderOrchestratorButton folderId={folder.id} presetId={preset.id} />
        <button
          type="button"
          role="switch"
          aria-checked={autoComplete}
          onClick={() => onAutoComplete(!autoComplete)}
          className="flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-ui hover:bg-chrome"
        >
          <span className="inline-flex size-6 shrink-0 items-center justify-center text-muted-foreground">
            <AutocompleteIcon />
          </span>
          <span className="min-w-0 flex-1">Автодополнение в документах</span>
          <span
            aria-hidden
            className={cn(
              "relative h-[18px] w-[30px] shrink-0 rounded-full p-0.5",
              autoComplete ? "bg-accent" : "bg-input"
            )}
          >
            <span
              className={cn(
                "block size-3.5 rounded-full bg-surface shadow-[0_1px_2px_rgba(31,30,29,0.2)] transition-transform",
                autoComplete && "translate-x-3"
              )}
            />
          </span>
        </button>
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
            <FolderTrashIcon />
          </span>
          Удалить папку
        </button>
      </div>
    </div>,
    document.body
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

function FolderTrashIcon() {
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
      <path d="M4 7h16" />
      <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M6 7l.8 11.2A2 2 0 0 0 8.8 20h6.4a2 2 0 0 0 2-1.8L18 7" />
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

const AGENT_CATEGORIES: { title: string; items: string[] }[] = [
  {
    title: "Учёба и наука",
    items: [
      "Исследование",
      "Учёба",
      "Проверка",
      "Математика",
      "Иностранные языки",
    ],
  },
  {
    title: "Текст",
    items: ["Письмо", "Перевод", "Презентации", "Креатив"],
  },
  {
    title: "Данные и техника",
    items: ["Данные и код", "Программирование"],
  },
  { title: "Предметные", items: ["Право", "Экономика", "Медицина"] },
  { title: "Прочее", items: ["Карьера", "Общие"] },
];

function StrokeCheck({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function CategoryTagIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5 text-muted-foreground"
    >
      <path d="M3.5 12.1V5a1.5 1.5 0 0 1 1.5-1.5h7.1a1.5 1.5 0 0 1 1 .4l7.5 7.5a1.5 1.5 0 0 1 0 2.1l-7.1 7.1a1.5 1.5 0 0 1-2.1 0l-7.5-7.5a1.5 1.5 0 0 1-.4-1z" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </svg>
  );
}

function AgentIconPicker({
  name,
  icon,
  onChange,
  onClose,
}: {
  name: string;
  icon: AgentIconDraft;
  onChange: (next: AgentIconDraft) => void;
  onClose: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Закрыть иконку"
        className="fixed inset-0 z-[44]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label="Иконка"
        className="absolute top-11 left-0 z-[45] w-[296px] rounded-xl border border-border-strong bg-surface p-2 text-left shadow-popover"
      >
        <div
          role="tablist"
          className="flex gap-0.5 rounded-lg bg-separator p-0.5"
        >
          {iconModes().map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={icon.kind === id}
              onClick={() => onChange({ ...icon, kind: id })}
              className={cn(
                "h-[26px] flex-1 cursor-pointer rounded-md text-label text-muted-foreground hover:text-foreground",
                icon.kind === id &&
                  "bg-surface font-medium text-foreground shadow-[0_1px_2px_rgba(31,30,29,0.10)]"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {icon.kind === "letter" && (
          <input
            value={icon.letters || iconLetters("", name)}
            aria-label="Одна или две буквы"
            maxLength={2}
            onChange={(event) =>
              onChange({
                ...icon,
                kind: "letter",
                letters: event.target.value.slice(0, 2),
              })
            }
            className="mt-2 h-8 w-full rounded-lg border border-input bg-surface px-2.5 text-body text-foreground uppercase focus:border-transparent focus:outline-2 focus:outline-offset-[-1px] focus:outline-accent focus:outline-solid"
          />
        )}
        {icon.kind === "glyph" && (
          <div
            role="radiogroup"
            aria-label="Знак"
            className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
          >
            {(Object.keys(AGENT_GLYPHS) as AgentGlyph[]).map((glyph) => {
              const [label, path] = AGENT_GLYPHS[glyph];
              const on = icon.glyph === glyph;
              return (
                <Tooltip key={glyph}>
                  <TooltipTrigger
                    delay={0}
                    render={
                      <button
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={label}
                        onClick={() =>
                          onChange({ ...icon, kind: "glyph", glyph })
                        }
                        className={cn(
                          "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-muted-foreground",
                          on
                            ? "bg-active text-foreground hover:bg-active"
                            : "hover:bg-separator hover:text-foreground"
                        )}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden
                          className="size-[18px]"
                        >
                          <path d={path} />
                        </svg>
                      </button>
                    }
                  />
                  <TooltipContent side="top">{label}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        )}
        {icon.kind === "emoji" && (
          <div
            role="radiogroup"
            aria-label="Эмодзи"
            className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
          >
            {AGENT_EMOJI.map((emoji) => {
              const on = icon.emoji === emoji;
              return (
                <button
                  key={emoji}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={emoji}
                  onClick={() => onChange({ ...icon, kind: "emoji", emoji })}
                  className={cn(
                    "inline-flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-[17px] leading-none",
                    on ? "bg-active hover:bg-active" : "hover:bg-separator"
                  )}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
        )}
        <div className="my-2 h-px bg-hover" />
        <div
          role="radiogroup"
          aria-label="Цвет"
          className="flex justify-between px-1 py-0.5"
        >
          {AGENT_HUES.map((hue, index) => {
            const on = icon.hueIndex === index;
            return (
              <button
                key={hue.label}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={hue.label}
                onClick={() => onChange({ ...icon, hueIndex: index })}
                className="size-[18px] cursor-pointer rounded-full"
                style={{
                  background: hue.hue,
                  boxShadow: on
                    ? "0 0 0 2px #FFFFFF, 0 0 0 4px #1F1E1D"
                    : "inset 0 0 0 1px rgba(31,30,29,0.08)",
                }}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Окно «Новый агент»: строка появляется только после «Создать агента». */
function AgentCreateDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (agent: FolderAgent) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState("Общие");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [mode, setMode] = useState<"zero" | "preset">("zero");
  const [presetId, setPresetId] = useState<string | null>(null);
  const [presetQuery, setPresetQuery] = useState("");
  const [icon, setIcon] = useState<AgentIconDraft>(DEFAULT_AGENT_ICON);
  const [iconOpen, setIconOpen] = useState(false);
  const [ai, setAi] = useState<"idle" | "busy" | "done">("idle");
  const canDescribe = role.trim().length > 8;
  const query = categoryQuery.trim().toLocaleLowerCase("ru");
  const groups = AGENT_CATEGORIES.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      item.toLocaleLowerCase("ru").includes(query)
    ),
  })).filter((group) => group.items.length > 0);
  const presets = filterCreatePresets(presetQuery);
  const face = AGENT_HUES[icon.hueIndex] ?? AGENT_HUES[0];

  useEffect(() => {
    if (ai !== "busy") return;
    const timer = window.setTimeout(() => setAi("done"), 1400);
    return () => window.clearTimeout(timer);
  }, [ai]);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        aria-label="Новый агент"
        backdropClassName="bg-foreground/18"
        className="w-[480px] border border-border-strong shadow-[0_24px_64px_rgba(31,30,29,0.18)]"
      >
        <div className="flex h-[52px] shrink-0 items-center gap-2 pr-2.5 pl-5">
          <DialogTitle className="flex-1 text-[15px]">Новый агент</DialogTitle>
          <Tooltip>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label="Закрыть"
                  onClick={onClose}
                  className={iconButtonVariants({ size: "md" })}
                >
                  <X className="size-4" />
                </button>
              }
            />
            <TooltipContent side="bottom" align="end">
              Закрыть · Esc
            </TooltipContent>
          </Tooltip>
        </div>
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pb-[18px]">
          <div className="flex items-end gap-3">
            <span className="relative inline-flex">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Иконка агента"
                      aria-haspopup="dialog"
                      aria-expanded={iconOpen}
                      onClick={() => setIconOpen((open) => !open)}
                      className="cursor-pointer border-0 bg-transparent p-0"
                    >
                      <AgentFace
                        name={name || "Агент"}
                        kind={icon.kind}
                        glyph={icon.glyph}
                        emoji={icon.emoji}
                        letters={icon.letters}
                        tint={face.tint}
                        hue={face.hue}
                        variant="create"
                      />
                    </button>
                  }
                />
                <TooltipContent side="top">Иконка</TooltipContent>
              </Tooltip>
              {iconOpen && (
                <AgentIconPicker
                  name={name || "Агент"}
                  icon={icon}
                  onChange={setIcon}
                  onClose={() => setIconOpen(false)}
                />
              )}
            </span>
            <label className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-label text-muted-foreground">Имя</span>
              <input
                autoFocus
                value={name}
                aria-label="Имя"
                placeholder="Например, Нормоконтролёр"
                onChange={(event) => setName(event.target.value)}
                className="h-9 rounded-lg border border-input bg-surface px-2.5 text-body text-foreground focus:border-transparent focus:outline-2 focus:outline-offset-[-1px] focus:outline-accent focus:outline-solid"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-label text-muted-foreground">
              Что он делает
            </span>
            <textarea
              value={role}
              rows={3}
              placeholder="Например: проверяет оформление глав по ГОСТ и методичке кафедры"
              onChange={(event) => {
                setRole(event.target.value);
                if (ai === "done") setAi("idle");
              }}
              className="resize-y rounded-[10px] border border-input bg-surface px-3 py-2.5 text-[13.5px] leading-[1.55] text-foreground"
            />
            <span className="flex min-h-[26px] items-center">
              {ai === "busy" ? (
                <span className="inline-flex animate-pulse-soft items-center gap-1.5 text-ui text-link">
                  <HomeSparkIcon className="size-4" />
                  Составляем инструкцию…
                </span>
              ) : ai === "done" ? (
                <span className="inline-flex items-center gap-1.5 text-ui text-success">
                  <StrokeCheck className="size-3.5" />
                  Инструкция готова · её можно поправить на странице агента
                </span>
              ) : (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <button
                        type="button"
                        disabled={!canDescribe}
                        onClick={() => setAi("busy")}
                        className={cn(
                          "-ml-1 inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-full pr-2 pl-1 text-ui hover:bg-hover disabled:cursor-default disabled:hover:bg-transparent",
                          canDescribe ? "text-link" : "text-edge"
                        )}
                      >
                        <HomeSparkIcon className="size-4" />
                        Составить инструкцию по описанию
                      </button>
                    }
                  />
                  <TooltipContent>
                    {canDescribe
                      ? "Инструкция по вашему описанию"
                      : "Сначала опишите, что он делает"}
                  </TooltipContent>
                </Tooltip>
              )}
            </span>
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="text-label text-muted-foreground">Категория</span>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={categoryOpen}
                onClick={() => setCategoryOpen((open) => !open)}
                className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-lg bg-chrome px-2.5 text-ui"
              >
                <CategoryTagIcon />
                {category}
                <ChevronDown
                  aria-hidden
                  className="size-3 stroke-[2.6] text-subtle-foreground"
                />
              </button>
              {categoryOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Закрыть категории"
                    className="fixed inset-0 z-[89]"
                    onClick={() => setCategoryOpen(false)}
                  />
                  <div
                    role="listbox"
                    aria-label="Категория"
                    className="absolute bottom-[34px] left-0 z-[90] w-[260px] overflow-hidden rounded-xl border border-border-strong bg-surface shadow-popover"
                  >
                    <label className="flex h-[38px] items-center gap-2 border-b border-separator px-2.5">
                      <Search
                        aria-hidden
                        className="size-3.5 stroke-[2.25] text-edge"
                      />
                      <input
                        autoFocus
                        value={categoryQuery}
                        aria-label="Найти категорию"
                        placeholder="Найти категорию"
                        onChange={(event) =>
                          setCategoryQuery(event.target.value)
                        }
                        className="min-w-0 flex-1 bg-transparent text-body outline-none"
                      />
                    </label>
                    <div className="max-h-[196px] overflow-y-auto p-1">
                      {groups.length === 0 ? (
                        <p className="px-2.5 py-2 text-ui text-subtle-foreground">
                          Нет такой категории
                        </p>
                      ) : (
                        groups.map((group) => (
                          <div key={group.title}>
                            <div className="px-2 pt-2 pb-1 text-meta font-medium text-subtle-foreground">
                              {group.title}
                            </div>
                            {group.items.map((item) => (
                              <button
                                key={item}
                                type="button"
                                role="option"
                                aria-selected={item === category}
                                onClick={() => {
                                  setCategory(item);
                                  setCategoryOpen(false);
                                  setCategoryQuery("");
                                }}
                                className="flex h-[30px] w-full cursor-pointer items-center rounded-md px-2 text-left text-ui hover:bg-hover"
                              >
                                <span className="flex-1">{item}</span>
                                {item === category && (
                                  <StrokeCheck className="size-3.5 text-link" />
                                )}
                              </button>
                            ))}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-label text-muted-foreground">Основа</span>
            <div
              role="tablist"
              className="flex gap-0.5 rounded-lg bg-separator p-0.5"
            >
              {(
                [
                  ["zero", "С нуля"],
                  ["preset", "Из моих агентов"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={mode === id}
                  onClick={() => setMode(id)}
                  className={cn(
                    "h-[26px] flex-1 cursor-pointer rounded-md text-label text-muted-foreground hover:text-foreground",
                    mode === id &&
                      "bg-surface font-medium text-foreground shadow-[0_1px_2px_rgba(31,30,29,0.10)]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {mode === "preset" && (
            <div className="-mt-1.5 overflow-hidden rounded-xl border border-border">
              <label className="flex h-[38px] items-center gap-2 border-b border-separator px-3">
                <Search
                  aria-hidden
                  className="size-3.5 stroke-[2.25] text-edge"
                />
                <input
                  value={presetQuery}
                  aria-label="Поиск агента"
                  placeholder="Найти агента"
                  onChange={(event) => setPresetQuery(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-body outline-none"
                />
              </label>
              <div className="max-h-[214px] overflow-y-auto p-1">
                {presets.length === 0 ? (
                  <p className="px-2.5 py-3 text-ui text-subtle-foreground">
                    Ничего не нашлось
                  </p>
                ) : (
                  presets.map((preset) => {
                    const selected = preset.id === presetId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          const next = fieldsFromPreset(preset, {
                            name,
                            role,
                          });
                          setPresetId(preset.id);
                          setName(next.name);
                          setRole(next.role);
                          setCategory(next.category);
                          setIcon((current) => ({
                            ...current,
                            kind: next.kind,
                            glyph: next.glyph,
                            hueIndex: next.hueIndex,
                          }));
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-left",
                          selected
                            ? "bg-separator hover:bg-separator"
                            : "hover:bg-chrome"
                        )}
                      >
                        <span
                          aria-hidden
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] text-[11px] font-semibold"
                          style={{
                            background: preset.tint,
                            color: preset.hue,
                          }}
                        >
                          {preset.initial}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-body">{preset.name}</span>
                          <span className="block truncate text-label text-subtle-foreground">
                            {preset.description}
                          </span>
                        </span>
                        {selected && (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.95}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                            className="size-4 shrink-0 text-link"
                          >
                            <path d="m5 12 4.5 4.5L19 7" />
                          </svg>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-separator px-4 py-3 pl-5">
          <button
            type="button"
            onClick={onClose}
            className="h-7 cursor-pointer rounded-lg border border-border-strong bg-surface px-2.5 text-ui hover:bg-chrome"
          >
            Отмена
          </button>
          <button
            type="button"
            disabled={!name.trim()}
            onClick={() => {
              const trimmed = name.trim();
              if (!trimmed) return;
              onCreate({
                id: `agent-${Date.now()}`,
                name: trimmed,
                category,
                ...createdAgentFace(icon),
              });
            }}
            className="h-7 cursor-pointer rounded-lg bg-foreground px-3 text-ui font-medium text-background disabled:cursor-default disabled:bg-input disabled:text-surface"
          >
            Создать агента
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
