"use client";

import { useSuspenseQueries, useSuspenseQuery } from "@tanstack/react-query";
import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { Check } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { FoldedDocumentIcon } from "@/components/icons";
import { RemovedScreen } from "@/components/removed-screen";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { chatQueries } from "@/features/chats/api";
import { documentQueries } from "@/features/documents/api";
import { DocumentHeader } from "@/features/documents/components/document-header";
import { DocumentLayout } from "@/features/documents/components/document-layout";
import { DocumentSurface } from "@/features/documents/components/document-surface";
import { FolderIsland } from "@/features/documents/components/folder-island";
import { ReviewIsland } from "@/features/documents/components/review-island";
import type { SideChatConfig } from "@/features/documents/components/side-chat/model";
import { SideChatPanel } from "@/features/documents/components/side-chat/side-chat-panel";
import { useInlineConfig } from "@/features/documents/components/side-chat/use-side-chat";
import {
  agentChangeIds,
  agentReviewKey,
  editsWaitingLabel,
  shouldCloseReview,
} from "@/features/documents/editor/agent-review";
import { useDocumentEditor } from "@/features/documents/editor/use-document-editor";
import type { FolderDocumentText } from "@/features/documents/model";
import {
  DocumentStoreProvider,
  useDocumentStore,
} from "@/features/documents/store/document-store-context";
import { folderQueries } from "@/features/folders/api";
import type { Folder } from "@/features/folders/model";
import {
  findLatestChat,
  listFolderChats,
  listFolderDocuments,
  locateEntry,
} from "@/features/folders/tree";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";

const FOLDER_ASSISTANT = "Ассистент папки";

/** Документ папки: редактор, островок настроек папки и чат папки рядом. */
export function FolderDocumentScreen({
  documentId,
  name,
}: {
  documentId: string;
  name: string;
}) {
  const { data: text } = useSuspenseQuery(
    documentQueries.folderDocument(documentId)
  );
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const location = locateEntry(tree, documentId);
  if (!location) {
    return <RemovedScreen title={name} note="Документ удалён из папки" />;
  }
  const { folder, path } = location;
  return (
    <DocumentStoreProvider
      key={documentId}
      init={{ chatId: findLatestChat(folder)?.id ?? null }}
    >
      <FolderDocumentLayout
        text={text}
        folder={folder}
        fileName={name}
        documentPath={[...path, `${name}.md`].join("/")}
      />
    </DocumentStoreProvider>
  );
}

function FolderDocumentLayout({
  text,
  folder,
  fileName,
  documentPath,
}: {
  text: FolderDocumentText;
  folder: Folder;
  fileName: string;
  documentPath: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [reviewOpen, setReviewOpen] = useState(
    (text.agentChanges?.length ?? 0) > 0
  );
  const autocomplete = useDocumentStore((state) => state.autocomplete);
  const config = useFolderChatConfig(folder);
  const inline = useInlineConfig(config, {
    quotePath: documentPath,
    defaultQuestion:
      "Проверь этот фрагмент: подкреплён ли он источниками папки?",
  });
  // Текст живёт в редакторе. Отметка в шапке смотрит на очередь правок.
  const editor = useDocumentEditor({
    text,
    label: fileName,
    autocomplete,
    onEdit: () => undefined,
  });
  const otherFiles = text.otherReviewFiles ?? [];

  return (
    <DocumentLayout panel={<SideChatPanel label="Чат папки" config={config} />}>
      <main
        aria-label="Редактор документа"
        className="relative flex h-full min-w-0 flex-col bg-surface"
      >
        <DocumentHeader
          editor={editor}
          panelName="чат папки"
          scrollRef={scrollRef}
        >
          <Breadcrumb folderName={folder.name} path={documentPath} />
          <FileMark
            editor={editor}
            initialPending={text.agentChanges?.length ?? 0}
          />
        </DocumentHeader>
        <DocumentSurface
          editor={editor}
          text={text}
          inline={inline}
          scrollRef={scrollRef}
        />
        {editor && reviewOpen ? (
          <ReviewSession
            editor={editor}
            fileName={fileName}
            otherFiles={otherFiles}
            onClose={setReviewOpen}
            folder={
              <FolderIsland
                folderId={folder.id}
                folderName={folder.name}
                folderDocumentCount={listFolderDocuments(folder).length}
                documentPath={documentPath}
                fileName={fileName}
              />
            }
          />
        ) : (
          <FolderIsland
            folderId={folder.id}
            folderName={folder.name}
            folderDocumentCount={listFolderDocuments(folder).length}
            documentPath={documentPath}
            fileName={fileName}
          />
        )}
      </main>
    </DocumentLayout>
  );
}

/**
 * Пока в этом файле есть правки — янтарная точка. Зелёная галочка
 * появляется, только когда очередь этого файла пуста.
 */
function FileMark({
  editor,
  initialPending,
}: {
  editor: Editor | null;
  initialPending: number;
}) {
  if (!editor) {
    return initialPending > 0 ? (
      <WaitingDot count={initialPending} />
    ) : (
      <SavedCheck />
    );
  }
  return <LiveFileMark editor={editor} />;
}

function LiveFileMark({ editor }: { editor: Editor }) {
  const pending = useEditorState({
    editor,
    selector: ({ editor: current }) => agentChangeIds(current.state.doc).length,
  });
  return pending > 0 ? <WaitingDot count={pending} /> : <SavedCheck />;
}

function WaitingDot({ count }: { count: number }) {
  const label = editsWaitingLabel(count);
  return (
    <Tooltip>
      <TooltipTrigger
        render={<span />}
        tabIndex={0}
        aria-label={label}
        className="ml-1.5 inline-flex size-1.5 shrink-0 rounded-full bg-warning"
      />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function SavedCheck() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<span />}
        tabIndex={0}
        aria-label="Сохранено"
        className="ml-1.5 inline-flex shrink-0 text-success"
      >
        <Check aria-hidden className="size-4" />
      </TooltipTrigger>
      <TooltipContent>Сохранено</TooltipContent>
    </Tooltip>
  );
}

/**
 * Островок правок держится, пока в этом файле есть пометки или вердикты,
 * а в других файлах ещё ждут правки. Пустой пульт без вердиктов не остаётся.
 */
function ReviewSession({
  editor,
  fileName,
  otherFiles,
  onClose,
  folder,
}: {
  editor: Editor;
  fileName: string;
  otherFiles: FolderDocumentText["otherReviewFiles"];
  onClose: (open: boolean) => void;
  folder: ReactNode;
}) {
  const stats = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const state = agentReviewKey.getState(current.state);
      return {
        pending: agentChangeIds(current.state.doc).length,
        decided: Object.keys(state?.decisions ?? {}).length,
      };
    },
  });
  const othersPending = (otherFiles ?? []).some((file) => file.pending > 0);
  const close = shouldCloseReview({
    pendingHere: stats.pending,
    decided: stats.decided,
    othersPending,
  });

  useEffect(() => {
    if (close) onClose(false);
  }, [close, onClose]);

  if (close) return folder;
  return (
    <ReviewIsland
      editor={editor}
      fileName={fileName}
      otherFiles={otherFiles ?? []}
    />
  );
}

/** Путь внутри папки, имя документа выделено. */
function Breadcrumb({
  folderName,
  path,
}: {
  folderName: string;
  path: string;
}) {
  const parts = path.split("/");
  const name = parts.pop();

  return (
    <>
      <Tooltip>
        <TooltipTrigger
          render={<span />}
          tabIndex={0}
          className="ml-1 inline-flex min-w-0 items-center truncate text-body whitespace-nowrap"
        >
          {parts.map((part, index) => (
            <span
              key={parts.slice(0, index + 1).join("/")}
              className="contents"
            >
              <span className="text-subtle-foreground">{part}</span>
              <span aria-hidden className="mx-[7px] text-edge">
                /
              </span>
            </span>
          ))}
          <FoldedDocumentIcon className="mr-[7px] size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 truncate font-medium">{name}</span>
        </TooltipTrigger>
        <TooltipContent>Путь внутри папки «{folderName}»</TooltipContent>
      </Tooltip>
    </>
  );
}

function useFolderChatConfig(folder: Folder): SideChatConfig {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const chats = listFolderChats(folder);
  const transcripts = useSuspenseQueries({
    queries: chats.map((chat) => chatQueries.transcript(chat.id)),
  });
  const { data: settings } = useSuspenseQuery(
    folderQueries.settings(folder.id)
  );
  const reverted = useDocumentStore((state) => state.revertedEdits);
  const toggleEditRevert = useDocumentStore((state) => state.toggleEditRevert);
  const folderPresetId = settings.presetId;
  const folderPreset = presetOrDefault(presets, folderPresetId);

  return {
    caption: `Чаты папки ${folder.name}`,
    chats: chats.map((chat, index) => {
      const presetId = transcripts[index]?.data.presetId;
      const preset = presets.find((candidate) => candidate.id === presetId);
      const inherited = presetId === folderPresetId;
      return {
        id: chat.id,
        title: chat.name,
        meta: `${preset?.name ?? ""}${inherited ? ` · ${FOLDER_ASSISTANT}` : ""}`,
      };
    }),
    defaultAssistant: { preset: folderPreset, note: FOLDER_ASSISTANT },
    emptyNote: FOLDER_ASSISTANT,
    folderAssistant: { presetId: folderPresetId, note: FOLDER_ASSISTANT },
    emptyHint: "Новый чат появится в папке после первого сообщения",
    placeholder: {
      chat: "Сообщение в чат папки…",
      newChat: `Новый чат в папке ${folder.name}…`,
    },
    sources: {
      label: "Папка",
      tooltip: "Источники: все источники папки · добавить свои для чата",
      notice: "Источники и документы папки ассистент видит всегда",
    },
    searching: "Ищет по источникам папки…",
    // Правки чатов папки меняют другие файлы: открытый текст они не трогают.
    edits: {
      reverted,
      onToggleRevert: (edit) => toggleEditRevert(edit.id),
    },
  };
}
