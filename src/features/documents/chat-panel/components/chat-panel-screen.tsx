"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { RemovedScreen } from "@/components/removed-screen";
import { agentQueries } from "@/features/agents/queries";
import { documentQueries } from "@/features/documents/api";
import { chatPanelQueries } from "@/features/documents/chat-panel/api";
import { DocumentColumn } from "@/features/documents/chat-panel/components/document-column";
import { FolderChat } from "@/features/documents/chat-panel/components/folder-chat";
import { FolderPanel } from "@/features/documents/chat-panel/components/folder-panel";
import {
  folderSourceChip,
  type PanelThread,
} from "@/features/documents/chat-panel/model";
import { useChatPanelStore } from "@/features/documents/chat-panel/store";
import { folderQueries } from "@/features/folders/api";
import {
  listFolderChats,
  listFolderDocuments,
  locateEntry,
} from "@/features/folders/tree";
import { sourceQueries } from "@/features/sources/api";
import { SourceColumn } from "@/features/sources/components/source-column";
import { getNow } from "@/lib/clock";
import { useToastStore } from "@/stores/toast";
import { useWorkspaceStore } from "@/stores/workspace";

/**
 * Ширина чата на артборде: 380, широкий щелчок по краю — 520.
 * Токена ширины нет, в тему имя не заводится.
 */
const CHAT_WIDTH = { narrow: 380, wide: 520 } as const;

const NO_SENT: readonly string[] = [];

/** Оболочка /documents/:id по начальному кадру правой панели чата. */
export function ChatPanelScreen({ documentId }: { documentId: string }) {
  const text = useSuspenseQuery(
    documentQueries.folderDocument(documentId)
  ).data;
  const tree = useSuspenseQuery(folderQueries.tree()).data;
  const scopes = useSuspenseQuery(sourceQueries.scopes()).data;
  const agents = useSuspenseQuery(agentQueries.list()).data;
  const location = locateEntry(tree, documentId);
  const folderId = location?.folder.id ?? "ml-coursework";
  const folderSources = useSuspenseQuery(
    chatPanelQueries.sources(folderId)
  ).data;
  const leftOpen = useChatPanelStore((state) => state.leftOpen);
  const column = useChatPanelStore((state) => state.column);
  const sourceZone = useChatPanelStore((state) => state.sourceZone);
  const selectedSourceId = useChatPanelStore((state) => state.selectedSourceId);
  const rightOpen = useChatPanelStore((state) => state.rightOpen);
  const zone = useChatPanelStore((state) => state.zone);
  const chatsExpanded = useChatPanelStore((state) => state.chatsExpanded);
  const view = useChatPanelStore((state) => state.view);
  const wide = useChatPanelStore((state) => state.wide);
  const activeChatId = useChatPanelStore((state) => state.activeChatId);
  const previousChatId = useChatPanelStore((state) => state.previousChatId);
  const createdChats = useChatPanelStore((state) => state.createdChats);
  const draft = useChatPanelStore((state) => state.draft);
  const sent =
    useChatPanelStore((state) => state.sent[activeChatId]) ?? NO_SENT;
  const citationKey = useChatPanelStore((state) => state.citationKey);
  const revertedEdits = useChatPanelStore((state) => state.revertedEdits);
  const openSubfolders = useChatPanelStore((state) => state.openSubfolders);
  const toggleLeft = useChatPanelStore((state) => state.toggleLeft);
  const toggleRight = useChatPanelStore((state) => state.toggleRight);
  const setZone = useChatPanelStore((state) => state.setZone);
  const setSourceZone = useChatPanelStore((state) => state.setSourceZone);
  const selectSource = useChatPanelStore((state) => state.selectSource);
  const toggleChatsExpanded = useChatPanelStore(
    (state) => state.toggleChatsExpanded
  );
  const setView = useChatPanelStore((state) => state.setView);
  const toggleWide = useChatPanelStore((state) => state.toggleWide);
  const openChat = useChatPanelStore((state) => state.openChat);
  const previousChat = useChatPanelStore((state) => state.previousChat);
  const setDraft = useChatPanelStore((state) => state.setDraft);
  const sendDraft = useChatPanelStore((state) => state.sendDraft);
  const toggleCitation = useChatPanelStore((state) => state.toggleCitation);
  const toggleEditRevert = useChatPanelStore((state) => state.toggleEditRevert);
  const toggleSubfolder = useChatPanelStore((state) => state.toggleSubfolder);
  const createChat = useChatPanelStore((state) => state.createChat);
  const showFolder = useChatPanelStore((state) => state.showFolder);
  const showToast = useToastStore((state) => state.showToast);
  const threadQuery = useSuspenseQuery(chatPanelQueries.thread(activeChatId));

  useEffect(() => {
    useWorkspaceStore.setState({ sidebarOpen: false });
  }, []);

  useEffect(() => {
    const place = locateEntry(tree, documentId);
    if (!place) return;
    showFolder(place.folder.id, listFolderChats(place.folder)[0]?.id ?? null);
  }, [tree, documentId, showFolder]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const backslash = event.key === "\\" || event.code === "Backslash";
      if ((event.ctrlKey || event.metaKey) && backslash && !event.repeat) {
        event.preventDefault();
        toggleLeft();
      }
      if (event.ctrlKey && event.key === "Tab") {
        event.preventDefault();
        previousChat();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleLeft, previousChat]);

  if (!location) {
    return <RemovedScreen title={documentId} note="Документ удалён из папки" />;
  }

  const created = createdChats.find((chat) => chat.id === activeChatId);
  const thread: PanelThread = created
    ? {
        ...threadQuery.data,
        title: created.name,
        leadName: "Научный руководитель",
        leadGlyph: "cap",
        working: false,
        messages: [],
        participants: [],
      }
    : threadQuery.data;
  const previousName =
    createdChats.find((chat) => chat.id === previousChatId)?.name ??
    listFolderChats(location.folder).find((chat) => chat.id === previousChatId)
      ?.name;

  return (
    <div className="flex h-full min-w-0">
      {leftOpen && column === "sources" ? (
        <SourceColumn
          folderId={location.folder.id}
          zone={sourceZone}
          selectedId={selectedSourceId}
          onZone={setSourceZone}
          onSelect={selectSource}
        />
      ) : null}
      {leftOpen && column === "folder" ? (
        <FolderPanel
          folder={location.folder}
          now={getNow()}
          zone={zone}
          chatsExpanded={chatsExpanded}
          created={createdChats}
          activeChatId={activeChatId}
          openSubfolders={openSubfolders}
          agents={agents}
          onZone={setZone}
          onToggleChats={toggleChatsExpanded}
          onOpenChat={openChat}
          onCreateChat={() => {
            showToast(createChat(location.folder.name), undefined, "bottom");
          }}
          onToggleSubfolder={toggleSubfolder}
        />
      ) : null}
      <DocumentColumn
        folderName={location.folder.name}
        path={location.path}
        fileName={
          listFolderDocuments(location.folder).find(
            (document) => document.id === documentId
          )?.name ?? documentId
        }
        text={text}
        view={view}
        leftOpen={leftOpen}
        rightOpen={rightOpen}
        sources={
          folderSources
            ? folderSourceChip(folderSources, scopes)
            : { areas: "", tags: "", empty: true }
        }
        onToggleLeft={toggleLeft}
        onToggleRight={toggleRight}
        onView={setView}
      />
      {rightOpen ? (
        <div
          className="relative h-full shrink-0"
          style={{ width: wide ? CHAT_WIDTH.wide : CHAT_WIDTH.narrow }}
        >
          <button
            type="button"
            aria-label={wide ? "Ширина панели 520" : "Ширина панели 380"}
            onClick={toggleWide}
            className="absolute top-0 bottom-0 -left-1 z-[6] w-1.5 cursor-col-resize"
          />
          <FolderChat
            thread={thread}
            draft={draft}
            sent={sent}
            citationKey={
              activeChatId === "methodology-ideas" ? citationKey : null
            }
            reverted={revertedEdits}
            canGoBack={Boolean(
              previousChatId && previousChatId !== activeChatId
            )}
            backLabel={
              previousName
                ? `Предыдущий чат: «${previousName}» · Ctrl + Tab`
                : "Предыдущего чата нет"
            }
            onDraft={setDraft}
            onSend={sendDraft}
            onBack={previousChat}
            onToggleCitation={toggleCitation}
            onRevert={toggleEditRevert}
          />
        </div>
      ) : null}
    </div>
  );
}
