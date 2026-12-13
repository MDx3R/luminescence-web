"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useState } from "react";

import {
  agentHueToTileTone,
  myAgentsQueryOptions,
  Permission,
  type AgentRecord,
} from "@/entities/agent";
import {
  Ask,
  chatKeys,
  Citation,
  FileEdits,
  Message,
  MessageCode,
  MessageGenerationInfo,
  MessageHandoff,
  setChatModelOverride,
  updateFileEditDecision,
  type AskPayload,
  type AssistantMessage,
  type ChatCitation,
  type ChatThread as ChatThreadRecord,
  type ConfirmPayload,
  type MessageMention,
  type UserAnswerItem,
  type UserMessage,
} from "@/entities/chat";
import {
  AUTO_MODEL_ID,
  modelCatalogQueryOptions,
  ModelPicker,
} from "@/entities/model";
import { SourcePicker, sourcesQueryOptions } from "@/entities/source";
import { ChatSettingsPanel } from "@/features/chat-settings";
import {
  AgentPicker,
  Composer,
  formatRecordingDuration,
  getChatDraft,
  useComposerStore,
  useResolveAsk,
  useResolveConfirm,
  useSendMessage,
  type ComposerDraftSegment,
} from "@/features/send-message";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Tile, type TileTone } from "@/shared/ui/tile";

import { ChatHeader } from "./chat-header";

function agentInitial(agent: AgentRecord | undefined): string {
  if (!agent) return "У";
  if (agent.icon.kind === "letter") return agent.icon.letter;
  return agent.name.slice(0, 1).toUpperCase();
}

function agentTone(agent: AgentRecord | undefined): TileTone {
  if (!agent || agent.icon.kind === "photo") return "folder";
  return agentHueToTileTone(agent.icon.hue);
}

function InteractiveAskCard({
  ask,
  onSubmit,
  onSkip,
}: {
  ask: AskPayload;
  onSubmit: (answers: UserAnswerItem[]) => void;
  onSkip: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [selectedByQuestion, setSelectedByQuestion] = useState<
    Record<string, string[]>
  >({});
  const [customByQuestion, setCustomByQuestion] = useState<
    Record<string, string>
  >({});

  const currentQuestion = ask.questions[stepIndex];
  if (!currentQuestion) return null;

  const selectedIds = selectedByQuestion[currentQuestion.id] ?? [];
  const customValue = customByQuestion[currentQuestion.id] ?? "";

  const handleToggleOption = (optionId: string) => {
    setSelectedByQuestion((prev) => {
      const current = prev[currentQuestion.id] ?? [];
      if (currentQuestion.multi) {
        const exists = current.includes(optionId);
        return {
          ...prev,
          [currentQuestion.id]: exists
            ? current.filter((id) => id !== optionId)
            : [...current, optionId],
        };
      }
      return {
        ...prev,
        [currentQuestion.id]: [optionId],
      };
    });
  };

  const hasCurrentAnswer =
    selectedIds.length > 0 || customValue.trim().length > 0;

  const handleSubmitAll = () => {
    const collected: UserAnswerItem[] = ask.questions.map((question) => {
      const chosenIds = selectedByQuestion[question.id] ?? [];
      const chosenLabels = question.options
        .filter((opt) => chosenIds.includes(opt.id))
        .map((opt) => opt.label);
      const custom = (customByQuestion[question.id] ?? "").trim();
      const parts = custom ? [...chosenLabels, custom] : chosenLabels;
      if (parts.length === 0) {
        return {
          questionId: question.id,
          question: question.question,
          answer: "Пропущено",
          skipped: true,
        };
      }
      return {
        questionId: question.id,
        question: question.question,
        answer: parts.join(", "),
      };
    });
    onSubmit(collected);
  };

  return (
    <Ask
      label={ask.label}
      step={stepIndex + 1}
      total={ask.questions.length}
      onPrev={() => setStepIndex((idx) => Math.max(0, idx - 1))}
      onNext={() =>
        setStepIndex((idx) => Math.min(ask.questions.length - 1, idx + 1))
      }
      question={currentQuestion.question}
      multi={currentQuestion.multi}
      options={currentQuestion.options.map((opt) => ({
        label: opt.label,
        sub: opt.sub,
        recommended: opt.recommended,
        selected: selectedIds.includes(opt.id),
        onSelect: () => handleToggleOption(opt.id),
      }))}
      customValue={customValue}
      onCustomChange={(value) =>
        setCustomByQuestion((prev) => ({
          ...prev,
          [currentQuestion.id]: value,
        }))
      }
      customPlaceholder={currentQuestion.customPlaceholder}
      canSubmit={hasCurrentAnswer}
      onSkip={onSkip}
      onSubmit={() => {
        if (stepIndex < ask.questions.length - 1) {
          setStepIndex((idx) => idx + 1);
        } else {
          handleSubmitAll();
        }
      }}
    />
  );
}

function InteractiveConfirmCard({
  confirm,
  onDecision,
}: {
  confirm: ConfirmPayload;
  onDecision: (
    decision: "allowed-once" | "allowed-chat" | "denied",
    note?: string
  ) => void;
}) {
  const [note, setNote] = useState("");
  const trimmedNote = note.trim() || undefined;

  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <Permission
        label={confirm.label}
        title={confirm.title}
        subtitle={confirm.subtitle}
        danger={confirm.danger}
        files={confirm.files?.map((file) => ({ name: file.name }))}
        noteValue={note}
        onNoteChange={setNote}
        rejectLabel={confirm.rejectLabel ?? "Отклонить"}
        allowLabel={
          confirm.allowLabel ??
          (confirm.danger ? "Удалить" : "Разрешить один раз")
        }
        onReject={() => onDecision("denied", trimmedNote)}
        onAllow={() => onDecision("allowed-once", trimmedNote)}
      />
      {confirm.allowForChat && !confirm.danger ? (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDecision("allowed-chat", trimmedNote)}
          >
            Разрешить в этом чате
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export interface ChatThreadProps {
  chat: ChatThreadRecord;
  scopeLabel?: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  defaultSettingsOpen?: boolean;
  className?: string;
}

/** Полный интерактивный виджет чата: шапка, живая лента, Ask/Confirm/FileEdits, Composer и панель настроек. */
export function ChatThread({
  chat,
  scopeLabel = "Без папки",
  sidebarOpen = true,
  onToggleSidebar,
  defaultSettingsOpen = false,
  className,
}: ChatThreadProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [settingsOpen, setSettingsOpen] = useState(defaultSettingsOpen);
  const [agentQuery, setAgentQuery] = useState("");
  const [sourceQuery, setSourceQuery] = useState("");
  const [openGenInfoId, setOpenGenInfoId] = useState<string | null>(null);
  const [openFileDiffKeys, setOpenFileDiffKeys] = useState<
    Record<string, boolean>
  >({});

  const draft = useComposerStore((state) =>
    getChatDraft(state.drafts, chat.id)
  );
  const setText = useComposerStore((state) => state.setText);
  const addMention = useComposerStore((state) => state.addMention);
  const setAllLibrary = useComposerStore((state) => state.setAllLibrary);
  const setSelectedAgentId = useComposerStore(
    (state) => state.setSelectedAgentId
  );
  const setActivePicker = useComposerStore((state) => state.setActivePicker);
  const toggleRecording = useComposerStore((state) => state.toggleRecording);
  const tickRecording = useComposerStore((state) => state.tickRecording);
  const cancelRecording = useComposerStore((state) => state.cancelRecording);
  const clearDraftAfterSend = useComposerStore(
    (state) => state.clearDraftAfterSend
  );

  const { data: agents = [] } = useQuery(myAgentsQueryOptions());
  const { data: catalog = [] } = useQuery(modelCatalogQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());

  const sendMessage = useSendMessage();
  const resolveAsk = useResolveAsk();
  const resolveConfirm = useResolveConfirm();

  useEffect(() => {
    if (!draft.recording.active) return;
    const timer = window.setInterval(() => {
      tickRecording(chat.id);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [chat.id, draft.recording.active, tickRecording]);

  const activeAgentId = draft.selectedAgentId ?? chat.agentId;
  const activeAgent =
    agents.find((agent) => agent.id === activeAgentId) ?? agents[0];

  const overrideModelEntry =
    chat.modelOverride && chat.modelOverride !== AUTO_MODEL_ID
      ? catalog.find((entry) => entry.id === chat.modelOverride)
      : undefined;
  const modelLabel = overrideModelEntry?.name ?? "Sonnet 5.5";

  const handleSetChatModel = (modelId: string | null) => {
    queryClient.setQueryData<ChatThreadRecord>(
      chatKeys.detail(chat.id),
      (current) => (current ? setChatModelOverride(current, modelId) : current)
    );
  };

  const handleSend = (overrideText?: string) => {
    const prompt = (overrideText ?? draft.text).trim();
    if (!prompt && draft.mentions.length === 0) return;
    sendMessage.mutate({
      chatId: chat.id,
      text: prompt,
      mentions: draft.mentions,
      modelLabel,
      agentName: activeAgent?.name ?? "Универсальный",
      agentInitial: agentInitial(activeAgent),
      agentTone: agentTone(activeAgent),
    });
    if (overrideText === undefined) {
      clearDraftAfterSend(chat.id);
    }
  };

  const handleSelectMention = (mention: MessageMention) => {
    addMention(chat.id, mention);
    setActivePicker(chat.id, "none");
  };

  const handleTextChange = (nextValue: string) => {
    setText(chat.id, nextValue);
    if (nextValue.endsWith("@")) {
      setActivePicker(chat.id, "mention-agent");
    } else if (nextValue.endsWith("#")) {
      setActivePicker(chat.id, "mention-source");
    }
  };

  const handleNavigateCitation = (citation: ChatCitation) => {
    router.push(routes.source(citation.sourceId));
  };

  const handleFileEditDecision = (
    messageId: string,
    decision: "applied" | "reverted",
    fileId?: string
  ) => {
    queryClient.setQueryData<ChatThreadRecord>(
      chatKeys.detail(chat.id),
      (current) =>
        current
          ? updateFileEditDecision(current, messageId, decision, fileId)
          : current
    );
  };

  const filteredAgents = agents.filter((agent) =>
    agent.name.toLowerCase().includes(agentQuery.trim().toLowerCase())
  );

  const filteredSources = sources.filter((source) =>
    source.name.toLowerCase().includes(sourceQuery.trim().toLowerCase())
  );

  const mirrorSegments: ComposerDraftSegment[] | undefined =
    draft.mentions.length > 0
      ? [
          ...draft.mentions.map((mention) => ({
            type:
              mention.kind === "agent"
                ? ("agent" as const)
                : ("source" as const),
            text: mention.label,
          })),
          ...(draft.text ? [{ text: ` ${draft.text}` }] : []),
        ]
      : undefined;

  const renderUserMessage = (msg: UserMessage) => (
    <Message
      key={msg.id}
      role="user"
      quote={msg.quote}
      answers={msg.answers?.map((item) => ({
        q: item.question,
        a: item.answer,
        skip: item.skipped,
      }))}
    >
      {msg.segments && msg.segments.length > 0
        ? msg.segments.map((seg, index) =>
            seg.type === "mention" ? (
              <Chip
                key={`${seg.mention.label}-${index}`}
                variant="mention"
                className="mr-[var(--space-1)] inline-flex align-middle"
              >
                {seg.mention.label}
              </Chip>
            ) : (
              <Fragment key={`t-${index}`}>{seg.text}</Fragment>
            )
          )
        : msg.text}
    </Message>
  );

  const renderAssistantMessage = (msg: AssistantMessage) => {
    const citationByIndex = new Map(
      (msg.citations ?? []).map((citation) => [citation.index, citation])
    );

    const inlineEditDocId =
      msg.fileEdits?.variant === "inline"
        ? msg.fileEdits.documentId
        : undefined;

    const editsNode = msg.fileEdits ? (
      msg.fileEdits.variant === "inline" ? (
        <FileEdits
          variant="inline"
          title={msg.fileEdits.title}
          status={msg.fileEdits.status === "applied" ? "applied" : "wait"}
          statusLabel={msg.fileEdits.statusLabel}
          add={msg.fileEdits.added}
          del={msg.fileEdits.removed}
          lines={msg.fileEdits.lines}
          onAccept={() => handleFileEditDecision(msg.id, "applied")}
          onReject={() => handleFileEditDecision(msg.id, "reverted")}
          onRevert={() => handleFileEditDecision(msg.id, "reverted")}
          onGo={
            inlineEditDocId
              ? () => router.push(routes.document(inlineEditDocId))
              : undefined
          }
        />
      ) : (
        <FileEdits
          variant="pending"
          title={msg.fileEdits.title}
          onAcceptAll={() => handleFileEditDecision(msg.id, "applied")}
          onRejectAll={() => handleFileEditDecision(msg.id, "reverted")}
          files={msg.fileEdits.files.map((file) => {
            const diffKey = `${msg.id}:${file.id}`;
            const fileDocumentId = file.documentId;
            return {
              path: file.path,
              add: file.added,
              del: file.removed,
              state: file.state,
              open: Boolean(openFileDiffKeys[diffKey]),
              lines: file.lines,
              onToggle: () =>
                setOpenFileDiffKeys((prev) => ({
                  ...prev,
                  [diffKey]: !prev[diffKey],
                })),
              onOpen: fileDocumentId
                ? () => router.push(routes.document(fileDocumentId))
                : undefined,
              onAccept: () =>
                handleFileEditDecision(msg.id, "applied", file.id),
              onReject: () =>
                handleFileEditDecision(msg.id, "reverted", file.id),
              onRevert: () =>
                handleFileEditDecision(msg.id, "reverted", file.id),
            };
          })}
        />
      )
    ) : undefined;

    const pendingAsk = msg.ask?.status === "pending" ? msg.ask : null;
    const pendingConfirm =
      msg.confirm?.status === "pending" ? msg.confirm : null;

    return (
      <div key={msg.id} className="flex flex-col gap-[var(--space-3)]">
        <Message
          role="assistant"
          compact={msg.compact}
          head={
            msg.head
              ? {
                  tile: (
                    <Tile size="xs" tone={msg.head.tone}>
                      {msg.head.initial}
                    </Tile>
                  ),
                  name: msg.head.name,
                  meta: msg.head.meta,
                }
              : undefined
          }
          trace={
            msg.trace
              ? {
                  label: msg.trace.label,
                  meta: msg.trace.meta,
                  working: msg.trace.working,
                  interactive: true,
                  steps: msg.trace.steps.map((step) => ({
                    tone: step.tone,
                    label: step.label,
                    sub: step.summary,
                    dur: step.durationLabel,
                    detail: step.detail,
                  })),
                }
              : undefined
          }
          handoff={
            msg.handoffs && msg.handoffs.length > 0 ? (
              <MessageHandoff
                rows={msg.handoffs.map((item) => ({
                  tile: (
                    <Tile size="xs" tone={item.tone}>
                      {item.initial}
                    </Tile>
                  ),
                  name: item.name,
                  task: item.task,
                  status: item.status,
                }))}
              />
            ) : undefined
          }
          edits={editsNode}
          sources={msg.citations?.map((citation) => ({
            tile: (
              <Tile size="xs" tone={citation.tone ?? "info"}>
                <Icon
                  name={citation.sourceType === "web" ? "globe" : "book"}
                  size="sm"
                  aria-hidden
                />
              </Tile>
            ),
            name: citation.title,
            where: citation.where,
            onClick: () => handleNavigateCitation(citation),
          }))}
          decisionLines={msg.decisionLines?.map((line) => ({
            text: line.text,
            rejected: line.rejected,
          }))}
          followUps={msg.followUps?.map((item) => {
            if (item.kind === "saving") {
              return { status: "work", label: item.label };
            }
            if (item.kind === "saved") {
              const savedSourceId = item.sourceId;
              return {
                status: "done",
                label: item.label,
                onClick: savedSourceId
                  ? () => router.push(routes.source(savedSourceId))
                  : undefined,
              };
            }
            return {
              label: item.label,
              saved: item.saved,
              onClick: () => handleSend(item.prompt),
            };
          })}
          error={
            msg.status === "error" && msg.errorText
              ? {
                  text: msg.errorText,
                  onRetry: () => handleSend("Повторить последний запрос"),
                }
              : undefined
          }
          actions={
            msg.status === "ready" ? (
              <>
                <IconButton
                  size="action"
                  label="Скопировать ответ"
                  onClick={() => {
                    const plain = msg.blocks
                      .map((b) =>
                        b.type === "code"
                          ? b.text
                          : b.inlines
                              .map((inl) =>
                                inl.type === "text"
                                  ? inl.text
                                  : `[${inl.index}]`
                              )
                              .join("")
                      )
                      .join("\n\n");
                    void navigator.clipboard?.writeText(plain);
                  }}
                >
                  <Icon name="copy" size="sm" aria-hidden />
                </IconButton>
                {msg.generationInfo ? (
                  <IconButton
                    size="action"
                    active={openGenInfoId === msg.id}
                    label="Сведения о генерации"
                    onClick={() =>
                      setOpenGenInfoId((prev) =>
                        prev === msg.id ? null : msg.id
                      )
                    }
                  >
                    <Icon name="info" size="sm" aria-hidden />
                  </IconButton>
                ) : null}
              </>
            ) : undefined
          }
          generationInfo={
            msg.generationInfo && openGenInfoId === msg.id ? (
              <MessageGenerationInfo
                headline={msg.generationInfo.headline}
                kpis={msg.generationInfo.kpis}
                sides={msg.generationInfo.sides.map((side) => ({
                  label: side.label,
                  total: side.total,
                  ariaLabel: `${side.label}: ${side.total}`,
                  rows: side.rows.map((row) => ({
                    label: row.label,
                    value: row.value,
                    width: `${row.widthPercent}%`,
                    color: row.colorToken,
                  })),
                }))}
              />
            ) : undefined
          }
        >
          {msg.blocks.map((block, blockIndex) =>
            block.type === "code" ? (
              <MessageCode key={`code-${blockIndex}`}>{block.text}</MessageCode>
            ) : (
              <p key={`p-${blockIndex}`} className="m-0">
                {block.inlines.map((inline, inlineIndex) => {
                  if (inline.type === "text") {
                    return (
                      <Fragment key={`txt-${inlineIndex}`}>
                        {inline.text}
                      </Fragment>
                    );
                  }
                  const citation = citationByIndex.get(inline.index);
                  if (!citation) {
                    return (
                      <Citation
                        key={`cit-${inlineIndex}`}
                        index={inline.index}
                      />
                    );
                  }
                  return (
                    <Citation
                      key={`cit-${inlineIndex}`}
                      mode="anchor"
                      index={citation.index}
                      title={citation.title}
                      tone={citation.tone}
                      sourceType={citation.sourceType}
                      quote={citation.quote}
                      onClick={() => handleNavigateCitation(citation)}
                    />
                  );
                })}
              </p>
            )
          )}
        </Message>

        {msg.delegatedReply ? (
          <Message
            role="assistant"
            delegated
            head={{
              tile: (
                <Tile size="xs" tone={msg.delegatedReply.head.tone}>
                  {msg.delegatedReply.head.initial}
                </Tile>
              ),
              name: msg.delegatedReply.head.name,
              meta: msg.delegatedReply.head.meta,
            }}
          >
            {msg.delegatedReply.paragraphs.map((text, index) => (
              <p key={`del-${index}`} className="m-0">
                {text}
              </p>
            ))}
          </Message>
        ) : null}

        {pendingAsk ? (
          <InteractiveAskCard
            ask={pendingAsk}
            onSubmit={(answers) =>
              resolveAsk.mutate({
                chatId: chat.id,
                messageId: msg.id,
                answers,
                skipped: false,
                modelLabel,
                agentName: activeAgent?.name ?? "Универсальный",
                agentInitial: agentInitial(activeAgent),
                agentTone: agentTone(activeAgent),
              })
            }
            onSkip={() =>
              resolveAsk.mutate({
                chatId: chat.id,
                messageId: msg.id,
                answers: pendingAsk.questions.map((q) => ({
                  questionId: q.id,
                  question: q.question,
                  answer: "Пропущено",
                  skipped: true,
                })),
                skipped: true,
                modelLabel,
                agentName: activeAgent?.name ?? "Универсальный",
                agentInitial: agentInitial(activeAgent),
                agentTone: agentTone(activeAgent),
              })
            }
          />
        ) : null}

        {pendingConfirm ? (
          <InteractiveConfirmCard
            confirm={pendingConfirm}
            onDecision={(decision, note) =>
              resolveConfirm.mutate({
                chatId: chat.id,
                messageId: msg.id,
                permissionId: pendingConfirm.permissionId,
                decision,
                note,
                modelLabel,
                agentName: activeAgent?.name ?? "Универсальный",
                agentInitial: agentInitial(activeAgent),
                agentTone: agentTone(activeAgent),
              })
            }
          />
        ) : null}
      </div>
    );
  };

  return (
    <div className={cn("flex min-h-0 flex-1 bg-bg", className)}>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatHeader
          title={chat.title}
          scopeLabel={scopeLabel}
          status={chat.status}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={onToggleSidebar}
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((open) => !open)}
        />

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[var(--space-6)] pt-[var(--space-6)] pb-[var(--space-4)]">
          <div className="mx-auto flex w-full max-w-[var(--column-w)] flex-col gap-[var(--space-6)]">
            {chat.messages.map((msg) =>
              msg.role === "user"
                ? renderUserMessage(msg)
                : renderAssistantMessage(msg)
            )}
          </div>
        </div>

        <div className="shrink-0 px-[var(--space-6)] pt-[var(--space-2)] pb-[var(--space-5)]">
          <div className="relative mx-auto w-full max-w-[var(--column-w)]">
            {draft.activePicker === "agent" ? (
              <div className="absolute right-0 bottom-[calc(100%+var(--space-2))] z-40">
                <AgentPicker
                  wide
                  ariaLabel="Оркестратор чата"
                  query={agentQuery}
                  onQueryChange={setAgentQuery}
                  searchPlaceholder="Найти агента"
                  groups={[
                    {
                      title: "Агенты",
                      items: filteredAgents.map((agent) => ({
                        id: agent.id,
                        initial: agentInitial(agent),
                        tone: agentTone(agent),
                        name: agent.name,
                        sub: agent.description,
                        selected: agent.id === activeAgent?.id,
                      })),
                    },
                  ]}
                  onSelect={(id) => {
                    setSelectedAgentId(chat.id, id);
                    setActivePicker(chat.id, "none");
                  }}
                  footerActions={[
                    {
                      icon: "layout-grid",
                      label: "Библиотека агентов",
                      onClick: () => router.push(routes.agents),
                    },
                    {
                      icon: "sliders-horizontal",
                      label: "Настройки чата",
                      onClick: () => {
                        setActivePicker(chat.id, "none");
                        setSettingsOpen(true);
                      },
                    },
                  ]}
                />
              </div>
            ) : null}

            {draft.activePicker === "mention-agent" ? (
              <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
                <AgentPicker
                  variant="mention"
                  ariaLabel="Позвать агента"
                  groups={[
                    {
                      title: "Позвать в чат",
                      items: agents.map((agent) => ({
                        id: agent.id,
                        initial: agentInitial(agent),
                        tone: agentTone(agent),
                        name: agent.name,
                        meta: agent.description,
                      })),
                    },
                  ]}
                  onSelect={(id) => {
                    const target = agents.find((a) => a.id === id);
                    if (target) {
                      handleSelectMention({
                        kind: "agent",
                        agentId: target.id,
                        label: `@${target.name}`,
                      });
                    }
                  }}
                  kbdHints={[
                    { key: "Enter", label: "вставить" },
                    { key: "Esc", label: "закрыть" },
                  ]}
                />
              </div>
            ) : null}

            {draft.activePicker === "source" ||
            draft.activePicker === "mention-source" ? (
              <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
                <SourcePicker
                  variant={
                    draft.activePicker === "mention-source"
                      ? "mention"
                      : "default"
                  }
                  ariaLabel="Источники"
                  query={sourceQuery}
                  onQueryChange={setSourceQuery}
                  searchPlaceholder="База знаний или источник"
                  sections={[
                    {
                      title: "Источники",
                      items: filteredSources.map((src) => ({
                        id: src.id,
                        name: src.name,
                        meta: src.meta,
                        onSelect: () =>
                          handleSelectMention({
                            kind: "source",
                            sourceId: src.id,
                            label: `#${src.name}`,
                          }),
                      })),
                    },
                  ]}
                  footerNote={
                    !draft.allLibrary ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setAllLibrary(chat.id, true);
                          setActivePicker(chat.id, "none");
                        }}
                      >
                        Вся библиотека
                      </Button>
                    ) : (
                      "Ищет по всей библиотеке"
                    )
                  }
                  onDone={() => setActivePicker(chat.id, "none")}
                />
              </div>
            ) : null}

            {draft.activePicker === "model" ? (
              <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
                <ModelPicker
                  ariaLabel="Модель для этого чата"
                  autoOption={{
                    name: "По агенту",
                    sub: "Наследовать модель оркестратора",
                    selected: !overrideModelEntry,
                    onSelect: () => {
                      handleSetChatModel(null);
                      setActivePicker(chat.id, "none");
                    },
                  }}
                  groups={[
                    {
                      title: "Переопределить в чате",
                      items: catalog.map((entry) => ({
                        id: entry.id,
                        tile: (
                          <Tile size="md" tone={entry.providerTone}>
                            {entry.providerLetter}
                          </Tile>
                        ),
                        name: entry.name,
                        sub: entry.quickSub,
                        tag: entry.tag,
                        selected: overrideModelEntry?.id === entry.id,
                        onSelect: () => {
                          handleSetChatModel(entry.id);
                          setActivePicker(chat.id, "none");
                        },
                      })),
                    },
                  ]}
                />
              </div>
            ) : null}

            <Composer
              value={draft.text}
              onChange={handleTextChange}
              onKeyDown={(event) => {
                if (event.key === "Escape" && draft.activePicker !== "none") {
                  setActivePicker(chat.id, "none");
                  return;
                }
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend();
                }
              }}
              mirrorSegments={mirrorSegments}
              placeholder="Спросить или позвать @агента…"
              inputAriaLabel="Сообщение агенту"
              recording={
                draft.recording.active
                  ? {
                      duration: formatRecordingDuration(
                        draft.recording.elapsedSeconds
                      ),
                      onCancel: () => cancelRecording(chat.id),
                      onDone: () => {
                        cancelRecording(chat.id);
                        setText(
                          chat.id,
                          draft.text
                            ? `${draft.text} Проверь оформление ссылок по ГОСТ`
                            : "Проверь оформление ссылок по ГОСТ"
                        );
                      },
                      onSend: () => {
                        cancelRecording(chat.id);
                        handleSend("Проверь оформление ссылок по ГОСТ");
                      },
                    }
                  : undefined
              }
              onAttach={() =>
                setActivePicker(
                  chat.id,
                  draft.activePicker === "source" ? "none" : "source"
                )
              }
              allLibraryChip={
                draft.allLibrary
                  ? {
                      label: "Вся библиотека",
                      closeLabel: "Убрать «Вся библиотека»",
                      onClose: () => setAllLibrary(chat.id, false),
                    }
                  : undefined
              }
              modelTrigger={{
                overrideLabel: overrideModelEntry?.name ?? null,
                expanded: draft.activePicker === "model",
                onClick: () =>
                  setActivePicker(
                    chat.id,
                    draft.activePicker === "model" ? "none" : "model"
                  ),
                onReset: () => handleSetChatModel(null),
              }}
              agentChip={{
                initial: agentInitial(activeAgent),
                tone: agentTone(activeAgent),
                name: activeAgent?.name ?? "Универсальный",
                expanded: draft.activePicker === "agent",
                onClick: () =>
                  setActivePicker(
                    chat.id,
                    draft.activePicker === "agent" ? "none" : "agent"
                  ),
              }}
              onMic={() => toggleRecording(chat.id)}
              onSend={() => handleSend()}
              isStreaming={sendMessage.isPending}
              sendDisabled={
                sendMessage.isPending ||
                (!draft.text.trim() && draft.mentions.length === 0)
              }
            />
          </div>
        </div>
      </div>

      {settingsOpen ? (
        <ChatSettingsPanel
          chat={chat}
          orchestrator={{
            name: activeAgent?.name ?? "Универсальный",
            role: activeAgent?.description ?? "Оркестратор этого чата",
            initial: agentInitial(activeAgent),
            tone: agentTone(activeAgent),
          }}
          orchestratorPickerOpen={draft.activePicker === "agent"}
          onToggleOrchestratorPicker={() =>
            setActivePicker(
              chat.id,
              draft.activePicker === "agent" ? "none" : "agent"
            )
          }
          onOpenSources={() => setActivePicker(chat.id, "source")}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </div>
  );
}
