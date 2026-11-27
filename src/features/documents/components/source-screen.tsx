"use client";

import { useSuspenseQueries, useSuspenseQuery } from "@tanstack/react-query";
import type { Editor } from "@tiptap/core";
import { useEffect, useRef } from "react";

import { Icon } from "@/components/icon";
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
import type { SideChatConfig } from "@/features/documents/components/side-chat/model";
import { SideChatPanel } from "@/features/documents/components/side-chat/side-chat-panel";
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
import type { Source } from "@/features/sources/model";
import { scopesOfTags } from "@/features/sources/scope-tags";
import { withoutExtension } from "@/features/sources/selection";
import { getNow } from "@/lib/clock";
import { useSaveShortcut } from "@/lib/use-save-shortcut";
import { useWorkspaceStore } from "@/stores/workspace";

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
      init={{ chatId: text.savedFromChatId ?? null, panelOpen: false }}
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
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const autocomplete = useDocumentStore((state) => state.autocomplete);
  const view = useDocumentStore((state) => state.view);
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
  const inScopes = scopesOfTags(source.tags, scopes);

  useEffect(() => {
    useWorkspaceStore.setState({ sidebarSection: "sources", sidebarOpen: true });
  }, []);

  const blocks = parseSourceBlocks(text.markdown);

  return (
    <DocumentLayout
      panel={<SideChatPanel label="Чат об источнике" config={config} />}
    >
      <main
        aria-label="Источник"
        className="relative flex h-full min-w-0 flex-col bg-surface"
      >
        <DocumentHeader
          editor={editor}
          panelName="чат"
          panelIcon="sliders-horizontal"
          panelLabelOverride="Настройки источника"
          scrollRef={scrollRef}
        >
          <SourceTitle source={source} />
        </DocumentHeader>
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-[max(48px,calc((100%-720px)/2))] pt-10 pb-[120px]"
        >
          <h1 className="mb-[10px] text-doc-title text-ink">
            {withoutExtension(source.name)}
          </h1>
          <div className="mb-6 flex flex-wrap items-center gap-1.5 text-ui-row text-subtle">
            {source.meta && <span>{source.meta}</span>}
            {(inScopes.length > 0 || source.tags.length > 0) && source.meta && (
              <span
                aria-hidden
                className="size-[3px] rounded-full bg-line-check"
              />
            )}
            {inScopes.map((scope) => (
              <span
                key={scope.id}
                className="inline-flex h-6 items-center rounded-pill bg-cite-tint px-[9px] text-ui-meta font-normal text-cite"
              >
                {scope.name}
              </span>
            ))}
            {source.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex h-6 items-center rounded-pill bg-accent-tint px-[9px] text-ui-meta font-normal text-accent-ink"
              >
                #{tag}
              </span>
            ))}
          </div>
          {view === "visual" ? (
            blocks.map((block, index) =>
              block.kind === "h2" ? (
                <h2
                  key={index}
                  className="mt-[26px] mb-2 text-doc-h2 tracking-[-0.005em] text-ink"
                >
                  {block.text}
                </h2>
              ) : (
                <p key={index} className="mb-3.5 text-doc-body text-ink">
                  {block.text}
                </p>
              )
            )
          ) : (
            <pre className="m-0 font-mono text-mono whitespace-pre-wrap text-ink">
              {text.markdown}
            </pre>
          )}
        </div>
        <SourceIsland
          source={source}
          suggestedScopeIds={text.suggestedScopeIds}
          onSave={save}
        />
      </main>
    </DocumentLayout>
  );
}

function parseSourceBlocks(
  markdown: string
): { kind: "h2" | "p"; text: string }[] {
  return markdown
    .split(/\n\n+/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 0 && !chunk.startsWith("# "))
    .map((chunk) =>
      chunk.startsWith("## ")
        ? { kind: "h2", text: chunk.slice(3).trim() }
        : { kind: "p", text: chunk }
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

function SourceTitle({ source }: { source: Source }) {
  const dirty = useSourceStore(selectDirty);

  return (
    <span className="ml-1 inline-flex min-w-0 items-center text-ui-title font-normal whitespace-nowrap">
      <span className="text-subtle">Источники</span>
      <span aria-hidden className="mx-2 text-faint">
        /
      </span>
      <Icon
        name="document"
        size="lg"
        className="mr-2 shrink-0 text-muted"
      />
      <span className="truncate font-medium text-ink">{source.name}</span>
      {dirty ? (
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            tabIndex={0}
            className="ml-2 inline-flex shrink-0 items-center gap-[5px] text-ui-meta text-wait-ink"
          >
            <span aria-hidden className="size-[7px] rounded-full bg-wait" />
            не сохранено
          </TooltipTrigger>
          <TooltipContent>
            Правки не сохранены · сохранение создаст новую версию
          </TooltipContent>
        </Tooltip>
      ) : (
        <Tooltip>
          <TooltipTrigger
            render={<span />}
            role="img"
            tabIndex={0}
            aria-label="Сохранено"
            className="ml-1.5 inline-flex shrink-0 text-success"
          >
            <Icon name="check" size="md" />
          </TooltipTrigger>
          <TooltipContent>Все правки сохранены</TooltipContent>
        </Tooltip>
      )}
    </span>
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
