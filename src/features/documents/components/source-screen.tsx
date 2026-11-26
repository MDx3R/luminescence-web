"use client";

import { useSuspenseQueries, useSuspenseQuery } from "@tanstack/react-query";
import type { Editor } from "@tiptap/core";
import { useRef } from "react";

import { RemovedScreen } from "@/components/removed-screen";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { chatQueries } from "@/features/chats/api";
import type { FileEdit } from "@/features/chats/model";
import { documentQueries } from "@/features/documents/api";
import { DocumentHeader } from "@/features/documents/components/document-header";
import { DocumentLayout } from "@/features/documents/components/document-layout";
import { DocumentSurface } from "@/features/documents/components/document-surface";
import type { SideChatConfig } from "@/features/documents/components/side-chat/model";
import { SideChatPanel } from "@/features/documents/components/side-chat/side-chat-panel";
import { useInlineConfig } from "@/features/documents/components/side-chat/use-side-chat";
import { SourceIsland } from "@/features/documents/components/source-island";
import { chatEditKey } from "@/features/documents/editor/chat-edit";
import { useDocumentEditor } from "@/features/documents/editor/use-document-editor";
import type { SourceText } from "@/features/documents/model";
import {
  DocumentStoreProvider,
  useDocumentStore,
} from "@/features/documents/store/document-store-context";
import { selectDirty } from "@/features/documents/store/source-store";
import {
  SourceStoreProvider,
  useSourceStore,
} from "@/features/documents/store/source-store-context";
import { folderQueries } from "@/features/folders/api";
import type { FolderTree } from "@/features/folders/model";
import {
  findTopFolder,
  listChats,
  listRecentChats,
} from "@/features/folders/tree";
import { presetQueries } from "@/features/presets/api";
import { sourceQueries } from "@/features/sources/api";
import type { Source, SourceKind } from "@/features/sources/model";
import { getNow } from "@/lib/clock";
import { useSaveShortcut } from "@/lib/use-save-shortcut";

/** Сколько недавних чатов предлагает панель источника. */
const RECENT_CHATS = 3;

/** Источник библиотеки: тот же редактор, но сохранение вручную и версии. */
export function SourceScreen({ sourceId }: { sourceId: string }) {
  const { data: text } = useSuspenseQuery(documentQueries.sourceText(sourceId));
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const source = sources.find((candidate) => candidate.id === sourceId);
  if (!source) {
    return (
      <RemovedScreen title="Источник" note="Источник удалён из библиотеки" />
    );
  }

  return (
    <DocumentStoreProvider
      key={sourceId}
      init={{ chatId: text.savedFromChatId ?? null }}
    >
      <SourceStoreProvider versions={text.versions}>
        <SourceLayout text={text} source={source} />
      </SourceStoreProvider>
    </DocumentStoreProvider>
  );
}

function SourceLayout({ text, source }: { text: SourceText; source: Source }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: tree } = useSuspenseQuery(folderQueries.tree());
  const autocomplete = useDocumentStore((state) => state.autocomplete);
  const markEdited = useSourceStore((state) => state.markEdited);
  const setChatEdit = useSourceStore((state) => state.setChatEdit);
  const editor = useDocumentEditor({
    text,
    label: source.name,
    pendingEdit: text.pendingEdit,
    note: text.note,
    autocomplete,
    onEdit: markEdited,
    onChatEditChange: setChatEdit,
  });
  const save = useSave(editor);
  const config = useSourceChatConfig(text, tree, editor);
  const inline = useInlineConfig(config, {
    quotePath: source.name,
    defaultQuestion: "Проверь этот фрагмент по методичке кафедры",
  });

  return (
    <DocumentLayout
      panel={<SideChatPanel label="Чат об источнике" config={config} />}
    >
      <main
        aria-label="Источник"
        className="relative flex h-full min-w-0 flex-col bg-surface"
      >
        <DocumentHeader editor={editor} panelName="чат" scrollRef={scrollRef}>
          <SourceTitle source={source} tree={tree} text={text} />
        </DocumentHeader>
        <DocumentSurface
          editor={editor}
          text={text}
          inline={inline}
          scrollRef={scrollRef}
        />
        <SourceIsland
          source={source}
          suggestedScopeIds={text.suggestedScopeIds}
          onSave={save}
        />
      </main>
    </DocumentLayout>
  );
}

/** Сохранение версии: кнопкой островка и по Ctrl+S. */
function useSave(editor: Editor | null): () => void {
  const versions = useSourceStore((state) => state.versions);
  const saveVersion = useSourceStore((state) => state.saveVersion);
  const showToast = useDocumentStore((state) => state.showToast);
  const dirty = useSourceStore(selectDirty);

  function save() {
    if (!dirty) return;
    // Версия запоминает, что в неё вошла правка из чата, до снятия подсветки.
    saveVersion(getNow());
    editor?.commands.markChatEditSaved();
    showToast(`Сохранено как версия v${(versions[0]?.number ?? 0) + 1}`);
  }

  useSaveShortcut(save);
  return save;
}

/** Откуда источник: подпись рядом с названием и подсказка к ней. */
function originOf(
  kind: SourceKind,
  origin: string | undefined,
  savedFromChat: string | undefined
): { label: string; tooltip: string } {
  switch (kind) {
    case "chat":
      return {
        label: "из чата",
        tooltip: savedFromChat
          ? `Сохранён из чата «${savedFromChat}»`
          : "Сохранён из ответа в чате",
      };
    case "file":
      return {
        label: origin ?? "файл",
        tooltip: "Загружен из файла · оригинал можно скачать",
      };
    case "link":
      return {
        label: "ссылка",
        tooltip: `${origin ?? "Страница"} · проверяется раз в неделю, при изменении создаётся новая версия`,
      };
    case "folder-document":
      return {
        label: "из документа",
        tooltip: `Сохранён из документа папки ${origin ?? ""}`.trim(),
      };
  }
}

function SourceTitle({
  source,
  tree,
  text,
}: {
  source: Source;
  tree: FolderTree;
  text: SourceText;
}) {
  const dirty = useSourceStore(selectDirty);
  const savedFromChat = listChats(tree).find(
    (chat) => chat.id === text.savedFromChatId
  )?.name;
  const origin = originOf(source.kind, source.origin, savedFromChat);

  return (
    <>
      <h1 className="text-title min-w-0 truncate font-semibold">
        {source.name}
      </h1>
      <Tooltip>
        <TooltipTrigger
          render={<span />}
          tabIndex={0}
          className="rounded bg-separator text-caption text-muted-foreground ml-2 shrink-0 px-[7px] py-px"
        >
          {origin.label}
        </TooltipTrigger>
        <TooltipContent>{origin.tooltip}</TooltipContent>
      </Tooltip>
      {dirty && (
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            tabIndex={0}
            className="text-meta text-warning-foreground ml-2 inline-flex shrink-0 items-center gap-[5px]"
          >
            <span aria-hidden className="bg-warning size-[7px] rounded-full" />
            не сохранено
          </TooltipTrigger>
          <TooltipContent>
            Правки не сохранены · сохранение создаст новую версию
          </TooltipContent>
        </Tooltip>
      )}
    </>
  );
}

/**
 * Чат рядом с источником: любой недавний чат может править источник.
 * Откат правки из чата убирает её блоки из текста, возврат ставит обратно.
 */
function useSourceChatConfig(
  text: SourceText,
  tree: FolderTree,
  editor: Editor | null
): SideChatConfig {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const recent = listRecentChats(tree, RECENT_CHATS);
  const savedFrom = listChats(tree).find(
    (chat) => chat.id === text.savedFromChatId
  );
  const chats =
    savedFrom && !recent.includes(savedFrom) ? [savedFrom, ...recent] : recent;
  const transcripts = useSuspenseQueries({
    queries: chats.map((chat) => chatQueries.transcript(chat.id)),
  });
  const chatEdit = useSourceStore((state) => state.chatEdit);
  const chatEditSavedIn = useSourceStore((state) => state.chatEditSavedIn);
  const markEdited = useSourceStore((state) => state.markEdited);
  const revertedEdits = useDocumentStore((state) => state.revertedEdits);
  const toggleEditRevert = useDocumentStore((state) => state.toggleEditRevert);
  const defaultPreset = presets.find((preset) => preset.isDefault);
  if (!defaultPreset) throw new Error("Нет пресета по умолчанию");
  const pendingEditId = text.pendingEdit?.editId;
  // Правка открытого источника откачена, если её нет в редакторе; правки
  // других файлов откатываются только в списке.
  const reverted =
    pendingEditId && chatEdit === "reverted"
      ? new Set([...revertedEdits, pendingEditId])
      : revertedEdits;

  function toggleRevert(edit: FileEdit) {
    if (edit.id !== pendingEditId) {
      toggleEditRevert(edit.id);
      return;
    }
    const current = editor && chatEditKey.getState(editor.state);
    if (!editor || !current) return;
    const revert = current.status !== "reverted";
    if (revert) editor.commands.revertChatEdit();
    else editor.commands.restoreChatEdit();
    // Несохранённая правка просто уходит или возвращается; сохранённая
    // уже часть версии, и её откат нужно сохранить новой версией.
    const savedBefore = revert
      ? current.status === "saved"
      : current.was === "saved";
    if (savedBefore) markEdited();
  }

  return {
    caption: "Недавние чаты · любой может править источник",
    chats: chats.map((chat, index) => {
      const presetId = transcripts[index]?.data.presetId;
      const preset = presets.find((candidate) => candidate.id === presetId);
      const where = findTopFolder(tree, chat.id)?.name ?? "без папки";
      return {
        id: chat.id,
        title: chat.name,
        meta: `${preset?.name ?? ""} · ${where}`,
      };
    }),
    defaultAssistant: { preset: defaultPreset },
    emptyNote: "Пресет по умолчанию",
    emptyHint:
      "Чат появится среди недавних после первого сообщения. Правки источника он предложит здесь",
    placeholder: {
      chat: "Попросите изменить источник…",
      newChat: "Новый чат об этом источнике…",
    },
    sources: {
      label: "Источник",
      tooltip: "Открытый источник уже в контексте чата · добавить другие",
      notice: "Открытый источник уже в контексте чата",
    },
    searching: "Ищет по источникам…",
    edits: {
      reverted,
      onToggleRevert: toggleRevert,
      noteFor: (edit) => {
        if (edit.id !== pendingEditId) return undefined;
        if (chatEdit === "pending") {
          return { text: "не сохранено", tone: "pending" };
        }
        if (chatEdit === "saved" && chatEditSavedIn) {
          return { text: `в версии v${chatEditSavedIn}`, tone: "saved" };
        }
        return undefined;
      },
    },
  };
}
