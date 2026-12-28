"use client";

import { Popover } from "@base-ui/react/popover";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState } from "react";

import type { AgentRecord } from "@/entities/agent";
import { agentHueToTileTone } from "@/entities/agent";
import {
  appendAssistantMessage,
  appendUserMessage,
  type AssistantContentBlock,
  type AssistantMessage,
  chatKeys,
  type ChatMessage,
  type ChatThread,
  Citation,
  type FileEditDecision,
  FileEdits,
  generateMockReply,
  Message,
  MessageCode,
  MessageHandoff,
  sendAndStreamReplyIntoCache,
  updateChatRemote,
  type UserMessage,
} from "@/entities/chat";
import { getPendingEdits } from "@/entities/document";
import { updateFolderChatRemote } from "@/entities/folder";
import {
  syncReviewToDocumentCache,
  useReviewEditsStore,
} from "@/features/review-edits";
import { AgentPicker, Composer } from "@/features/send-message";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { useToastStore } from "@/shared/model/toast";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { MenuSurface } from "@/shared/ui/menu";
import { PanelMessages } from "@/shared/ui/panel";
import { Tile, type TileTone } from "@/shared/ui/tile";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";

const PANEL_ATTACHABLE_FILES = [
  "Методика_главы_2.docx",
  "Результаты_RAG.csv",
  "Заметки_рецензента.pdf",
] as const;

export interface PanelChatTabProps {
  mode: "chat" | "edits";
  chat: ChatThread | null;
  documentId: string;
  documentTitle: string;
  folderAgents: readonly AgentRecord[];
  orchestrator?: AgentRecord;
  onOpenFile?: (documentId: string) => void;
  onEnterEditsMode?: () => void;
}

function getAgentTileMeta(agent?: AgentRecord): {
  tone: TileTone;
  glyph?: IconName;
  initial: string;
} {
  if (!agent) {
    return { tone: "accent", glyph: "graduation-cap", initial: "Н" };
  }
  const tone =
    agent.icon.kind === "photo" ? "accent" : agentHueToTileTone(agent.icon.hue);
  const glyph = agent.icon.kind === "glyph" ? agent.icon.glyph : undefined;
  return {
    tone,
    glyph,
    initial: agent.name.slice(0, 1).toUpperCase(),
  };
}

function renderAssistantBlock(
  block: AssistantContentBlock,
  citations: AssistantMessage["citations"],
  blockKey: string
) {
  if (block.type === "code") {
    return <MessageCode key={blockKey}>{block.text}</MessageCode>;
  }
  return (
    <p key={blockKey} className="m-0">
      {block.inlines.map((inline, idx) => {
        if (inline.type === "citation") {
          const matched = citations?.find((c) => c.index === inline.index);
          return (
            <Citation
              key={`${blockKey}-c-${idx}`}
              index={inline.index}
              title={matched?.title}
            />
          );
        }
        return <Fragment key={`${blockKey}-t-${idx}`}>{inline.text}</Fragment>;
      })}
    </p>
  );
}

function CompactChatMessage({
  message,
  onOpenFile,
  onEnterEditsMode,
  onCopy,
}: {
  message: ChatMessage;
  onOpenFile?: (documentId: string) => void;
  onEnterEditsMode?: () => void;
  onCopy: (text: string) => void;
}) {
  if (message.role === "user") {
    const segments = message.segments;
    return (
      <Message role="user" compact>
        {segments && segments.length > 0
          ? segments.map((seg, idx) =>
              seg.type === "text" ? (
                <Fragment key={`${message.id}-s-${idx}`}>{seg.text}</Fragment>
              ) : (
                <span
                  key={`${message.id}-m-${idx}`}
                  className="font-medium text-success"
                >
                  {seg.mention.label}
                </span>
              )
            )
          : message.text}
      </Message>
    );
  }

  const inlineEdits =
    message.fileEdits?.variant === "inline" ? message.fileEdits : null;
  const folderEdits =
    message.fileEdits?.variant === "folder" ? message.fileEdits : null;

  const plainText = message.blocks
    .map((block) =>
      block.type === "code"
        ? block.text
        : block.inlines
            .map((inline) =>
              inline.type === "text" ? inline.text : `[${inline.index}]`
            )
            .join("")
    )
    .join("\n");

  const handoffNode =
    message.handoffs && message.handoffs.length > 0 ? (
      <MessageHandoff
        rows={message.handoffs.map((item) => ({
          tile: (
            <Tile size="sm" tone={item.tone}>
              {item.initial}
            </Tile>
          ),
          name: item.name,
          task: item.task,
          status: item.status,
        }))}
      />
    ) : undefined;

  return (
    <>
      <Message
        role="assistant"
        compact
        head={
          message.head
            ? {
                tile: (
                  <Tile size="sm" tone={message.head.tone}>
                    {message.head.initial}
                  </Tile>
                ),
                name: message.head.name,
                meta: message.head.meta,
              }
            : undefined
        }
        trace={
          message.trace
            ? {
                label: message.trace.label,
                meta: message.trace.meta,
                working: message.trace.working,
              }
            : undefined
        }
        handoff={handoffNode}
        edits={
          inlineEdits ? (
            <FileEdits
              variant="inline"
              title={inlineEdits.title}
              status={inlineEdits.status === "pending" ? "wait" : "applied"}
              statusLabel={inlineEdits.statusLabel}
              add={inlineEdits.added}
              del={inlineEdits.removed}
              lines={inlineEdits.lines}
              onGo={() => {
                if (onEnterEditsMode) {
                  onEnterEditsMode();
                } else if (inlineEdits.documentId) {
                  onOpenFile?.(inlineEdits.documentId);
                }
              }}
            />
          ) : folderEdits ? (
            <FileEdits
              variant="pending"
              title={folderEdits.title}
              status={
                folderEdits.files.some((f) => f.state === "pending")
                  ? "wait"
                  : "applied"
              }
              files={folderEdits.files.map((item) => ({
                path: item.path,
                add: item.added,
                del: item.removed,
                state: item.state,
                lines: item.lines,
                onToggle: () => {
                  if (onEnterEditsMode) {
                    onEnterEditsMode();
                  } else if (item.documentId) {
                    onOpenFile?.(item.documentId);
                  }
                },
              }))}
            />
          ) : undefined
        }
        sources={message.citations?.map((c) => ({
          tile: (
            <span className="inline-flex h-[var(--status)] items-center justify-center rounded-sm bg-cite-tint px-[var(--space-1-5)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']']">
              {`${c.index}`}
            </span>
          ),
          name: c.title,
          where: c.where,
        }))}
        actions={
          <IconButton
            size="sm"
            label="Копировать"
            tooltip="Копировать"
            onClick={() => onCopy(plainText)}
          >
            <Icon name="copy" size="sm" />
          </IconButton>
        }
      >
        {message.blocks.map((block, idx) =>
          renderAssistantBlock(
            block,
            message.citations,
            `${message.id}-b-${idx}`
          )
        )}
      </Message>

      {message.delegatedReply ? (
        <Message
          role="assistant"
          compact
          delegated
          head={{
            tile: (
              <Tile size="sm" tone={message.delegatedReply.head.tone}>
                {message.delegatedReply.head.initial}
              </Tile>
            ),
            name: message.delegatedReply.head.name,
            meta: message.delegatedReply.head.meta,
          }}
        >
          {message.delegatedReply.paragraphs.map((text, idx) => (
            <p key={`${message.id}-dr-${idx}`} className="m-0">
              {text}
            </p>
          ))}
        </Message>
      ) : null}
    </>
  );
}

/**
 * Чат папки в правой панели документа (`ChatPanel.dc.html` и `Edits.dc.html`).
 * Использует боевой `<Composer compact />`, `<Message compact />`, `<FileEdits />`
 * и `<AgentPicker />` внутри `@base-ui/react/popover`, хранит отправленные сообщения
 * в кеше TanStack Query и связывает `FileEdits` с `useReviewEditsStore`.
 */
export function PanelChatTab({
  mode,
  chat,
  documentId,
  documentTitle,
  folderAgents,
  orchestrator,
  onOpenFile,
  onEnterEditsMode,
}: PanelChatTabProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const chatDraft = useDocumentWorkspaceStore((state) => state.chatDraft);
  const setChatDraft = useDocumentWorkspaceStore((state) => state.setChatDraft);
  const wholeLibraryChip = useDocumentWorkspaceStore(
    (state) => state.wholeLibraryChip
  );
  const setWholeLibraryChip = useDocumentWorkspaceStore(
    (state) => state.setWholeLibraryChip
  );
  const selectedOrchestratorId = useDocumentWorkspaceStore(
    (state) => state.selectedOrchestratorId
  );
  const setSelectedOrchestratorId = useDocumentWorkspaceStore(
    (state) => state.setSelectedOrchestratorId
  );
  const isSending = useDocumentWorkspaceStore((state) => state.isSending);
  const setIsSending = useDocumentWorkspaceStore((state) => state.setIsSending);

  const review = useReviewEditsStore((state) => state.review);
  const acceptAllFiles = useReviewEditsStore((state) => state.acceptAllFiles);
  const rejectAllFiles = useReviewEditsStore((state) => state.rejectAllFiles);
  const acceptInActiveFile = useReviewEditsStore(
    (state) => state.acceptInActiveFile
  );
  const rejectInActiveFile = useReviewEditsStore(
    (state) => state.rejectInActiveFile
  );
  const switchFile = useReviewEditsStore((state) => state.switchFile);
  const restoreSnapshot = useReviewEditsStore((state) => state.restoreSnapshot);
  const undoLast = useReviewEditsStore((state) => state.undoLast);

  const [leadPickerOpen, setLeadPickerOpen] = useState(false);
  const [leadQuery, setLeadQuery] = useState("");
  const [methCollapsed, setMethCollapsed] = useState(true);
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [mentionPickerOpen, setMentionPickerOpen] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  const effectiveOrchestrator =
    folderAgents.find((item) => item.id === selectedOrchestratorId) ??
    orchestrator ??
    folderAgents[0];

  const orchMeta = getAgentTileMeta(effectiveOrchestrator);
  const orchName = effectiveOrchestrator?.name ?? "Научный руководитель";

  // Читаем отправленные в панели сообщения напрямую из кеша TanStack Query,
  // чтобы история сохранялась при переключении документов и не дублировалась в useState.
  const persistedPanelMessages = (chat?.messages ?? []).filter((msg) =>
    msg.id.startsWith("panel-")
  );

  useEffect(() => {
    const el = feedRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [documentId, mode, persistedPanelMessages.length]);

  const handleCopy = (text: string) => {
    void navigator.clipboard?.writeText(text);
    showToast("Скопировано");
  };

  const handleDraftChange = (nextValue: string) => {
    if (nextValue.includes("#Вся библиотека")) {
      setWholeLibraryChip(true);
      setChatDraft(nextValue.replace("#Вся библиотека", "").trimStart());
      return;
    }
    setChatDraft(nextValue);
    setMentionPickerOpen(/(^|\s)@$/.test(nextValue));
  };

  const handleAttachNextFile = () => {
    const nextFile =
      PANEL_ATTACHABLE_FILES.find((file) => !attachedFiles.includes(file)) ??
      PANEL_ATTACHABLE_FILES[0];
    if (!attachedFiles.includes(nextFile)) {
      setAttachedFiles((prev) => [...prev, nextFile]);
    }
    showToast(`Файл прикреплён: ${nextFile}`);
  };

  const handleSend = async () => {
    const trimmed = chatDraft.trim();
    if (!trimmed || isSending) return;

    const now = getNow();
    const baseCount = chat?.messages.length ?? 0;
    const userMsgId = `panel-u-${baseCount + 1}`;
    const segments: UserMessage["segments"] = wholeLibraryChip
      ? [
          {
            type: "mention",
            mention: {
              kind: "source",
              sourceId: "whole-library",
              label: "#Вся библиотека",
            },
          },
          { type: "text", text: ` ${trimmed}` },
        ]
      : [{ type: "text", text: trimmed }];

    const userMessage: UserMessage = {
      id: userMsgId,
      role: "user",
      createdAt: now,
      text: wholeLibraryChip ? `#Вся библиотека ${trimmed}` : trimmed,
      segments,
    };

    if (chat) {
      queryClient.setQueryData<ChatThread | null>(
        chatKeys.detail(chat.id),
        (prev) => (prev ? appendUserMessage(prev, userMessage) : prev)
      );
    }

    setChatDraft("");
    setAttachedFiles([]);
    setMentionPickerOpen(false);
    setIsSending(true);

    try {
      if (isApiEnabled() && chat && isUuid(chat.id)) {
        await sendAndStreamReplyIntoCache({
          queryClient,
          chatId: chat.id,
          content: trimmed,
          agentId: effectiveOrchestrator?.id,
          agentName: orchName,
          agentInitial: orchMeta.initial,
          agentTone: orchMeta.tone,
          compact: true,
        });
        return;
      }

      const reply = await generateMockReply({
        replyId: `panel-a-${baseCount + 2}`,
        prompt: trimmed,
        mentions: wholeLibraryChip
          ? [
              {
                kind: "source",
                sourceId: "whole-library",
                label: "#Вся библиотека",
              },
            ]
          : undefined,
        targetDocumentId: documentId,
        targetDocumentTitle: documentTitle,
        agentName: orchName,
        agentInitial: orchMeta.initial,
        agentTone: orchMeta.tone,
        compact: true,
      });

      if (chat) {
        queryClient.setQueryData<ChatThread | null>(
          chatKeys.detail(chat.id),
          (prev) => (prev ? appendAssistantMessage(prev, reply) : prev)
        );
      }
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Не удалось отправить сообщение"
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleBulkReviewDecision = (kind: "accept" | "reject") => {
    const result = kind === "accept" ? acceptAllFiles() : rejectAllFiles();
    if (!result) return;
    syncReviewToDocumentCache(queryClient, result.next.files);
    showToast(
      kind === "accept"
        ? "Все правки в файлах приняты"
        : "Все правки в файлах отклонены",
      {
        label: "Отменить",
        onSelect: () => {
          const restored = restoreSnapshot(result.previous);
          syncReviewToDocumentCache(queryClient, restored.files);
        },
      }
    );
  };

  const handleFileReviewDecision = (
    targetDocId: string,
    kind: "accept" | "reject"
  ) => {
    const prevActive = review?.activeDocumentId;
    if (prevActive && prevActive !== targetDocId) {
      switchFile(targetDocId);
    }
    const next =
      kind === "accept" ? acceptInActiveFile() : rejectInActiveFile();
    if (prevActive && prevActive !== targetDocId) {
      switchFile(prevActive);
    }
    if (!next) return;
    syncReviewToDocumentCache(queryClient, next.files);
    showToast(
      kind === "accept" ? "Правки в файле приняты" : "Правки в файле отклонены",
      {
        label: "Отменить",
        onSelect: () => {
          const reverted = undoLast();
          if (reverted) {
            syncReviewToDocumentCache(queryClient, reverted.files);
          }
        },
      }
    );
  };

  const resolveFileState = (targetDocId: string): FileEditDecision => {
    const entry = review?.files.find((f) => f.documentId === targetDocId);
    if (!entry) return "pending";
    if (getPendingEdits(entry).length > 0) return "pending";
    return entry.edits.some((e) => e.status === "accepted")
      ? "applied"
      : "reverted";
  };

  const chapter1State = resolveFileState("chapter-1");
  const notesState = resolveFileState("notes");
  const anyEditsPending =
    chapter1State === "pending" || notesState === "pending";

  const filteredAgents = folderAgents.filter((agent) =>
    agent.name.toLowerCase().includes(leadQuery.trim().toLowerCase())
  );

  const isArtboardDoc =
    !isApiEnabled() && (documentId === "chapter-1" || documentId === "notes");

  const showChapterArtboardFeed =
    !isApiEnabled() &&
    documentId === "chapter-1" &&
    mode === "chat" &&
    (!chat || chat.id === "chat-edits" || chat.id === "chat-methodology");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelMessages ref={feedRef}>
        {showChapterArtboardFeed ? (
          <>
            <Message role="user" compact>
              Какие метрики подойдут, чтобы оценить ответы RAG-ассистента в
              курсовой? Размеченных вопросов будет около 50.
            </Message>

            <Message
              role="assistant"
              compact
              head={{
                tile: (
                  <Tile
                    size="sm"
                    tone="accent"
                    icon="graduation-cap"
                    aria-hidden="true"
                  />
                ),
                name: "Научный руководитель",
              }}
            >
              <p className="m-0">
                Возьмём три группы: точность поиска, то есть Recall@k{" "}
                <Citation
                  index={1}
                  title="Методы оценки моделей.pdf"
                  onClick={() => router.push(routes.source("s2"))}
                />
                , опору на источники — долю утверждений с цитатой{" "}
                <Citation
                  index={2}
                  title="Систематический обзор RAG-систем.pdf"
                  onClick={() => router.push(routes.source("s1"))}
                />
                , и экспертную оценку 1–5. Хватит ли 50 вопросов, попросил
                проверить Методолога.
              </p>
            </Message>

            <Message
              role="assistant"
              compact
              delegated
              delegateTone="teal"
              collapsed={methCollapsed}
              onToggleCollapse={() => setMethCollapsed((prev) => !prev)}
              className="[&_.text-faint]:text-subtle"
              head={{
                tile: (
                  <Tile
                    size="sm"
                    tone="teal"
                    icon="compass"
                    aria-hidden="true"
                  />
                ),
                name: "Методолог",
              }}
            >
              <p className="m-0">
                Предложил структуру раздела 2.3: три группы метрик (точность
                поиска, faithfulness и экспертная оценка) и объём выборки 120
                вопросов.
              </p>
            </Message>

            <Message
              role="assistant"
              compact
              head={{
                tile: (
                  <Tile
                    size="sm"
                    tone="accent"
                    icon="graduation-cap"
                    aria-hidden="true"
                  />
                ),
                name: "Научный руководитель",
              }}
              edits={
                <FileEdits
                  variant="pending"
                  title="Изменения в папке · 1 файл"
                  files={[
                    {
                      path: "Главы/Глава 2. Методология.md",
                      add: 14,
                      del: 0,
                      open: true,
                      state: "pending",
                      lines: [
                        { type: "add", text: "## 2.3 Метрики оценки" },
                        {
                          type: "add",
                          text: "Качество ответов оцениваем по трём группам метрик:",
                        },
                        {
                          type: "add",
                          text: "- Recall@k — доля вопросов, где нужный фрагмент попал в top-k [1];",
                        },
                      ],
                      onToggle: onEnterEditsMode,
                      onAccept: () => showToast("Правки в файле приняты"),
                      onReject: () => showToast("Правки в файле отклонены"),
                    },
                  ]}
                />
              }
              actions={
                <IconButton
                  size="sm"
                  label="Копировать"
                  tooltip="Копировать"
                  onClick={() =>
                    handleCopy(
                      "Учёл совет Методолога и вписал в главу раздел 2.3: три группы метрик и объём выборки."
                    )
                  }
                >
                  <Icon name="copy" size="sm" />
                </IconButton>
              }
            >
              <p className="m-0">
                Учёл совет Методолога и вписал в главу раздел 2.3: три группы
                метрик и объём выборки.
              </p>
            </Message>

            <Message role="user" compact>
              <span className="font-medium text-success">@Нормоконтролёр</span>{" "}
              проверь, как оформлен раздел 2.3
            </Message>

            <Message
              role="assistant"
              compact
              className="[&_.text-faint]:text-subtle"
              head={{
                tile: (
                  <Tile
                    size="sm"
                    tone="success"
                    icon="shield-check"
                    aria-hidden="true"
                  />
                ),
                name: "Нормоконтролёр",
              }}
              sources={[
                {
                  tile: (
                    <span className="inline-flex h-[var(--status)] items-center justify-center rounded-sm bg-cite-tint px-[var(--space-1-5)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']']">
                      1
                    </span>
                  ),
                  name: "Методичка кафедры.pdf",
                  where: "с. 22",
                  onClick: () => router.push(routes.source("s4")),
                },
              ]}
              actions={
                <IconButton
                  size="sm"
                  label="Копировать"
                  tooltip="Копировать"
                  onClick={() =>
                    handleCopy(
                      "Две правки по методичке [1]: подпись таблицы 2.1 ставится над таблицей, а ссылки [1] и [2] — по ГОСТ Р 7.0.5. Предложил их прямо в тексте."
                    )
                  }
                >
                  <Icon name="copy" size="sm" />
                </IconButton>
              }
            >
              <p className="m-0">
                Две правки по методичке{" "}
                <Citation
                  index={1}
                  title="Методичка кафедры.pdf"
                  onClick={() => router.push(routes.source("s4"))}
                />
                : подпись таблицы 2.1 ставится над таблицей, а ссылки [1] и [2]
                — по ГОСТ Р 7.0.5. Предложил их прямо в тексте.
              </p>
            </Message>

            {persistedPanelMessages.map((msg) => (
              <CompactChatMessage
                key={msg.id}
                message={msg}
                onOpenFile={onOpenFile}
                onEnterEditsMode={onEnterEditsMode}
                onCopy={handleCopy}
              />
            ))}
          </>
        ) : isArtboardDoc && mode === "edits" ? (
          <>
            <Message role="user" compact>
              Сделай раздел 1.1 и список сценариев точнее
            </Message>

            <Message
              role="assistant"
              compact
              head={{
                tile: (
                  <Tile
                    size="sm"
                    tone="accent"
                    icon="graduation-cap"
                    aria-hidden="true"
                  />
                ),
                name: "Научный руководитель",
              }}
              edits={
                <FileEdits
                  variant="pending"
                  title="Изменения в папке · 2 файла"
                  className="mt-[var(--space-0-5)]"
                  status={anyEditsPending ? undefined : "applied"}
                  onRejectAll={
                    anyEditsPending
                      ? () => handleBulkReviewDecision("reject")
                      : undefined
                  }
                  onAcceptAll={
                    anyEditsPending
                      ? () => handleBulkReviewDecision("accept")
                      : undefined
                  }
                  files={[
                    {
                      path: "Главы/Глава 1. Обзор литературы.md",
                      add: 3,
                      del: 3,
                      state: chapter1State,
                      onToggle: () => onOpenFile?.("chapter-1"),
                      onAccept:
                        chapter1State === "pending"
                          ? () =>
                              handleFileReviewDecision("chapter-1", "accept")
                          : undefined,
                      onReject:
                        chapter1State === "pending"
                          ? () =>
                              handleFileReviewDecision("chapter-1", "reject")
                          : undefined,
                    },
                    {
                      path: "Заметки к теме.md",
                      add: 2,
                      del: 1,
                      state: notesState,
                      onToggle: () => onOpenFile?.("notes"),
                      onAccept:
                        notesState === "pending"
                          ? () => handleFileReviewDecision("notes", "accept")
                          : undefined,
                      onReject:
                        notesState === "pending"
                          ? () => handleFileReviewDecision("notes", "reject")
                          : undefined,
                    },
                  ]}
                />
              }
            >
              <p className="m-0">
                Уточнил формулировки в разделе 1.1 и в списке сценариев: три
                правки в главе 1, они ждут вашего решения прямо в тексте. В
                заметки добавил метрики.
              </p>
            </Message>

            {persistedPanelMessages.map((msg) => (
              <CompactChatMessage
                key={msg.id}
                message={msg}
                onOpenFile={onOpenFile}
                onEnterEditsMode={onEnterEditsMode}
                onCopy={handleCopy}
              />
            ))}
          </>
        ) : chat && chat.messages.length > 0 ? (
          chat.messages.map((msg) => (
            <CompactChatMessage
              key={msg.id}
              message={msg}
              onOpenFile={onOpenFile}
              onEnterEditsMode={onEnterEditsMode}
              onCopy={handleCopy}
            />
          ))
        ) : (
          <div className="my-auto flex flex-col items-center gap-[var(--space-2)] py-[var(--space-6)] text-center text-ui-row text-subtle">
            <Icon name="chat" size="lg" className="text-faint" />
            <span>Задайте вопрос по документу или попросите внести правки</span>
          </div>
        )}
      </PanelMessages>

      <div className="relative px-[var(--space-3)] pt-[var(--space-2-5)] pb-[var(--space-3)]">
        {mentionPickerOpen && folderAgents.length > 0 ? (
          <div className="ds-pop-up absolute right-[var(--space-3)] bottom-[calc(100%-var(--space-1))] left-[var(--space-3)] z-30">
            <MenuSurface
              role="listbox"
              aria-label="Позвать агента"
              className="w-full"
              items={folderAgents.map((agent) => ({
                id: agent.id,
                icon: "agents",
                label: `@${agent.name}`,
                sub: agent.description,
                onClick: () => {
                  setChatDraft(
                    chatDraft.replace(/(^|\s)@$/, `$1@${agent.name} `)
                  );
                  setMentionPickerOpen(false);
                },
              }))}
            />
          </div>
        ) : null}

        <Composer
          compact
          value={chatDraft}
          onChange={handleDraftChange}
          onKeyDown={(event) => {
            if (event.key === "Escape" && mentionPickerOpen) {
              event.preventDefault();
              setMentionPickerOpen(false);
              return;
            }
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void handleSend();
            }
          }}
          placeholder="Сообщение · @ — позвать агента"
          inputAriaLabel="Сообщение в чат папки"
          attachments={attachedFiles.map((fileName) => ({
            id: fileName,
            name: fileName,
            onRemove: () =>
              setAttachedFiles((prev) =>
                prev.filter((item) => item !== fileName)
              ),
          }))}
          allLibraryChip={
            wholeLibraryChip
              ? {
                  label: "Вся библиотека",
                  closeLabel: "Убрать поиск по всей библиотеке",
                  onClose: () => setWholeLibraryChip(false),
                }
              : undefined
          }
          onAttach={handleAttachNextFile}
          rightActions={
            <>
              <Popover.Root
                open={leadPickerOpen}
                onOpenChange={setLeadPickerOpen}
              >
                <Popover.Trigger className="inline-flex h-[var(--control-sm)] min-w-0 flex-[0_1_auto] cursor-pointer items-center gap-[var(--space-1-5)] overflow-hidden rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-normal whitespace-nowrap text-muted transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] hover:bg-hover hover:text-ink">
                  <Tile
                    size="xs"
                    tone={orchMeta.tone}
                    icon={orchMeta.glyph}
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    {!orchMeta.glyph ? orchMeta.initial : undefined}
                  </Tile>
                  <span className="truncate">{orchName}</span>
                  <Icon
                    name="chevron-down"
                    size="sm"
                    className="shrink-0"
                    aria-hidden
                  />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="top" align="end" sideOffset={8}>
                    <Popover.Popup className="ds-pop-up z-30 outline-none">
                      <AgentPicker
                        wide
                        scrollable
                        ariaLabel="Оркестратор чата"
                        query={leadQuery}
                        onQueryChange={setLeadQuery}
                        searchPlaceholder="Найти агента"
                        groups={[
                          {
                            title: "Агенты папки",
                            items: filteredAgents.map((agent) => {
                              const meta = getAgentTileMeta(agent);
                              return {
                                id: agent.id,
                                name: agent.name,
                                sub: agent.description,
                                tile: (
                                  <Tile
                                    size="md"
                                    tone={meta.tone}
                                    icon={meta.glyph}
                                    aria-hidden="true"
                                  >
                                    {!meta.glyph ? meta.initial : undefined}
                                  </Tile>
                                ),
                                selected:
                                  agent.id === effectiveOrchestrator?.id,
                                onSelect: () => {
                                  setSelectedOrchestratorId(agent.id);
                                  setLeadPickerOpen(false);
                                  if (
                                    isApiEnabled() &&
                                    chat &&
                                    isUuid(chat.id) &&
                                    isUuid(agent.id)
                                  ) {
                                    const req =
                                      chat.folderId && isUuid(chat.folderId)
                                        ? updateFolderChatRemote(
                                            chat.folderId,
                                            chat.id,
                                            { agent_id: agent.id }
                                          )
                                        : updateChatRemote(chat.id, {
                                            agent_id: agent.id,
                                          });
                                    void req.catch((error: unknown) => {
                                      showToast(
                                        error instanceof Error
                                          ? error.message
                                          : "Не удалось сменить агента"
                                      );
                                    });
                                  }
                                },
                              };
                            }),
                          },
                        ]}
                      />
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </>
          }
          onSend={() => void handleSend()}
          sendDisabled={isSending}
          className="w-full"
        />
      </div>
    </div>
  );
}
