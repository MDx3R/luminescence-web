"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment } from "react";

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
  FileEdits,
  generateMockReply,
  Message,
  MessageCode,
  type UserMessage,
} from "@/entities/chat";
import {
  AUTO_MODEL_ID,
  modelCatalogQueryOptions,
  ModelPicker,
} from "@/entities/model";
import { AllFilesReviewBanner } from "@/features/review-edits";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { PanelMessages } from "@/shared/ui/panel";
import { Tile } from "@/shared/ui/tile";
import { useDocumentWorkspaceStore } from "@/widgets/document-workspace/model/store";

export interface PanelChatTabProps {
  chat: ChatThread | null;
  documentId: string;
  documentTitle: string;
  orchestrator?: AgentRecord;
  onOpenFile?: (documentId: string) => void;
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
}: {
  message: ChatMessage;
  onOpenFile?: (documentId: string) => void;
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
                <Chip
                  key={`${message.id}-m-${idx}`}
                  variant="mention"
                  className="mx-[var(--space-0-5)] inline-flex"
                >
                  {seg.mention.label}
                </Chip>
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

  return (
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
            onGo={
              onOpenFile && inlineEdits.documentId
                ? () => {
                    if (inlineEdits.documentId) {
                      onOpenFile(inlineEdits.documentId);
                    }
                  }
                : undefined
            }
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
              onOpen:
                onOpenFile && item.documentId
                  ? () => {
                      if (item.documentId) {
                        onOpenFile(item.documentId);
                      }
                    }
                  : undefined,
            }))}
          />
        ) : undefined
      }
      sources={message.citations?.map((c) => ({
        name: c.title,
        where: c.where,
      }))}
    >
      {message.blocks.map((block, idx) =>
        renderAssistantBlock(block, message.citations, `${message.id}-b-${idx}`)
      )}
    </Message>
  );
}

/**
 * Вкладка «Чат» правой панели документа (`ChatPanel.dc.html` и `Edits.dc.html`).
 * Контекст папки подключён неявно (кнопки пикера источников нет),
 * `#Вся библиотека` добавляет съёмный чип, `ModelTrigger` наследует или переопределяет модель.
 */
export function PanelChatTab({
  chat,
  documentId,
  documentTitle,
  orchestrator,
  onOpenFile,
}: PanelChatTabProps) {
  const queryClient = useQueryClient();
  const { data: modelCatalog = [] } = useQuery(modelCatalogQueryOptions());

  const chatDraft = useDocumentWorkspaceStore((state) => state.chatDraft);
  const setChatDraft = useDocumentWorkspaceStore((state) => state.setChatDraft);
  const wholeLibraryChip = useDocumentWorkspaceStore(
    (state) => state.wholeLibraryChip
  );
  const setWholeLibraryChip = useDocumentWorkspaceStore(
    (state) => state.setWholeLibraryChip
  );
  const selectedModelId = useDocumentWorkspaceStore(
    (state) => state.selectedModelId
  );
  const setSelectedModelId = useDocumentWorkspaceStore(
    (state) => state.setSelectedModelId
  );
  const modelPickerOpen = useDocumentWorkspaceStore(
    (state) => state.modelPickerOpen
  );
  const setModelPickerOpen = useDocumentWorkspaceStore(
    (state) => state.setModelPickerOpen
  );
  const isSending = useDocumentWorkspaceStore((state) => state.isSending);
  const setIsSending = useDocumentWorkspaceStore((state) => state.setIsSending);

  const inheritedModelEntry = modelCatalog.find(
    (item) => item.id === orchestrator?.model.modelId
  );
  const overriddenModelEntry = selectedModelId
    ? modelCatalog.find((item) => item.id === selectedModelId)
    : undefined;

  const modelTriggerLabel = overriddenModelEntry
    ? overriddenModelEntry.name
    : orchestrator?.model.auto !== false
      ? "Авто · наследуется"
      : (inheritedModelEntry?.name ?? "Наследуется");

  const handleDraftChange = (nextValue: string) => {
    if (nextValue.includes("#Вся библиотека")) {
      setWholeLibraryChip(true);
      setChatDraft(nextValue.replace("#Вся библиотека", "").trimStart());
      return;
    }
    setChatDraft(nextValue);
  };

  const handleSend = async () => {
    const trimmed = chatDraft.trim();
    if (!trimmed || isSending) return;

    const now = getNow();
    const userMsgId = `panel-u-${(chat?.messages.length ?? 0) + 1}`;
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
    setIsSending(true);

    try {
      const reply = await generateMockReply({
        replyId: `panel-a-${(chat?.messages.length ?? 0) + 2}`,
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
        modelLabel: overriddenModelEntry?.name ?? inheritedModelEntry?.name,
        agentName: orchestrator?.name,
        agentInitial: orchestrator?.name.slice(0, 1).toUpperCase(),
        agentTone:
          orchestrator && orchestrator.icon.kind !== "photo"
            ? agentHueToTileTone(orchestrator.icon.hue)
            : undefined,
        compact: true,
      });

      if (chat) {
        queryClient.setQueryData<ChatThread | null>(
          chatKeys.detail(chat.id),
          (prev) => (prev ? appendAssistantMessage(prev, reply) : prev)
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PanelMessages>
        {chat && chat.messages.length > 0 ? (
          chat.messages.map((msg) => (
            <CompactChatMessage
              key={msg.id}
              message={msg}
              onOpenFile={onOpenFile}
            />
          ))
        ) : (
          <div className="my-auto flex flex-col items-center gap-[var(--space-2)] py-[var(--space-6)] text-center text-ui-row text-subtle">
            <Icon name="chat" size="lg" className="text-faint" />
            <span>Задайте вопрос по документу или попросите внести правки</span>
          </div>
        )}
      </PanelMessages>

      <AllFilesReviewBanner onOpenFile={onOpenFile} />

      {/* Компактное поле ввода чата папки (без кнопки пикера источников) */}
      <div className="relative mx-[var(--space-3)] mt-[var(--space-2-5)] mb-[var(--space-3)] box-border rounded-xl border border-line-control bg-surface shadow-hairline">
        {modelPickerOpen ? (
          <div className="absolute right-0 bottom-[calc(100%+var(--space-2))] z-30">
            <ModelPicker
              mode="quick"
              ariaLabel="Выбор модели для чата папки"
              autoOption={{
                name: "Наследовать от агента",
                sub: inheritedModelEntry?.name ?? "Автовыбор модели",
                selected: selectedModelId === null,
                onSelect: () => setSelectedModelId(null),
              }}
              models={modelCatalog
                .filter((m) => m.id !== AUTO_MODEL_ID)
                .slice(0, 5)
                .map((m) => ({
                  id: m.id,
                  name: m.name,
                  sub: m.quickSub,
                  tag: m.tag,
                  selected: selectedModelId === m.id,
                  onSelect: () => setSelectedModelId(m.id),
                }))}
            />
          </div>
        ) : null}

        {wholeLibraryChip ? (
          <div className="flex flex-wrap items-center gap-[var(--space-1-5)] px-[var(--space-3)] pt-[var(--space-2-5)]">
            <Chip
              variant="mention"
              onClose={() => setWholeLibraryChip(false)}
              closeLabel="Убрать #Вся библиотека"
            >
              #Вся библиотека
            </Chip>
          </div>
        ) : null}

        <div className="block min-w-0 px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-1)]">
          <textarea
            rows={2}
            value={chatDraft}
            placeholder="Спросить по папке или попросить правку…"
            aria-label="Сообщение в чат папки"
            onChange={(event) => handleDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void handleSend();
              }
            }}
            className="w-full resize-none border-0 bg-transparent p-0 font-sans text-body-sm text-ink outline-none placeholder:text-faint"
          />
        </div>

        <div className="flex min-h-[calc(var(--control-sm)+var(--space-2))] flex-nowrap items-center gap-[var(--space-1)] px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-2)]">
          {!wholeLibraryChip ? (
            <button
              type="button"
              onClick={() => setWholeLibraryChip(true)}
              className="inline-flex h-[var(--control-sm)] cursor-pointer items-center gap-[var(--space-1)] rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] text-subtle hover:bg-hover hover:text-ink"
            >
              <Icon name="hash" size="sm" />
              <span>Вся библиотека</span>
            </button>
          ) : null}

          <div className="ml-auto inline-flex min-w-0 items-center gap-[var(--space-1)]">
            <button
              type="button"
              aria-expanded={modelPickerOpen}
              aria-haspopup="listbox"
              onClick={() => setModelPickerOpen(!modelPickerOpen)}
              className={cn(
                "inline-flex h-[var(--control-sm)] max-w-[calc(var(--space-12)*3)] min-w-0 cursor-pointer items-center gap-[var(--space-1)] rounded-sm border-0 bg-transparent px-[var(--space-2)] font-sans text-[length:var(--text-xs)] whitespace-nowrap text-muted hover:bg-hover hover:text-ink",
                selectedModelId !== null && "text-accent-ink"
              )}
            >
              <span className="truncate">{modelTriggerLabel}</span>
              <Icon name="chevron-down" size="sm" className="shrink-0" />
            </button>

            <button
              type="button"
              disabled={!chatDraft.trim() || isSending}
              aria-label="Отправить"
              onClick={() => void handleSend()}
              className="inline-flex size-[var(--control-sm)] flex-none cursor-pointer items-center justify-center rounded-pill border-0 bg-ink p-0 text-on-ink hover:not-disabled:bg-ink-body disabled:cursor-default disabled:bg-line-check"
            >
              <Icon name="send" size="sm" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
