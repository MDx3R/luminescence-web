"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  Fragment,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";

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
  markChatReadRemote,
  Message,
  MessageCaret,
  MessageCode,
  MessageGenerationInfo,
  MessageHandoff,
  MessageStepDot,
  setChatModelOverride,
  updateChatRemote,
  updateFileEditDecision,
  usePendingChatStore,
  type AskPayload,
  type AssistantMessage,
  type ChatCitation,
  type ChatThread as ChatThreadRecord,
  type ConfirmPayload,
  type MessageMention,
  type TraceStep,
  type UserAnswerItem,
  type UserMessage,
} from "@/entities/chat";
import { updateFolderChatRemote } from "@/entities/folder";
import {
  AUTO_MODEL_ID,
  modelCatalogQueryOptions,
  ModelPicker,
} from "@/entities/model";
import { SourcePicker, sourcesQueryOptions } from "@/entities/source";
import {
  ChatSettingsPanel,
  type ChatSettingsOrchestratorInfo,
} from "@/features/chat-settings";
import {
  AgentPicker,
  Composer,
  getChatDraft,
  useCancelMessage,
  useComposerStore,
  useRegenerateMessage,
  useResolveAsk,
  useResolveConfirm,
  useSendMessage,
  type ComposerDraftSegment,
} from "@/features/send-message";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Chip } from "@/shared/ui/chip";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Tile, type TileTone } from "@/shared/ui/tile";

import { ChatHeader } from "./chat-header";

const SKIP_LABEL = "—";

const COMPOSER_PENDING_FILES = [
  {
    id: "ce-1",
    path: "Глава 1. Обзор литературы.md",
    add: "+18",
    del: "−4",
    documentId: "chapter-1",
  },
  {
    id: "ce-2",
    path: "Заметки к теме.md",
    add: "+6",
    del: "−2",
    documentId: "notes",
  },
] as const;

function agentInitial(agent: AgentRecord | undefined): string {
  if (!agent) return "У";
  if (agent.icon.kind === "letter") return agent.icon.letter;
  return agent.name.slice(0, 1).toUpperCase();
}

function agentTone(agent: AgentRecord | undefined): TileTone {
  if (!agent || agent.icon.kind === "photo") return "folder";
  return agentHueToTileTone(agent.icon.hue);
}

function isPageFetchStep(step: TraceStep): boolean {
  return step.label === "Чтение страницы" || step.label === "fetch_page";
}

function buildTraceDots(steps: readonly TraceStep[]) {
  const seen = new Set<string>();
  const dots: { key: string; tone: TraceStep["tone"]; icon?: IconName }[] = [];

  for (const step of steps) {
    if (step.tone === "route") continue;
    const kindKey = isPageFetchStep(step) ? "page" : step.tone;
    if (seen.has(kindKey)) continue;
    seen.add(kindKey);
    dots.push({
      key: kindKey,
      tone: step.tone,
      icon:
        kindKey === "page"
          ? "document"
          : step.tone === "book"
            ? "sources"
            : step.tone === "answer"
              ? "arrow-right"
              : undefined,
    });
  }

  if (dots.length === 0) return undefined;

  return (
    <>
      {dots.map((dot) => (
        <MessageStepDot key={dot.key} tone={dot.tone} icon={dot.icon} />
      ))}
    </>
  );
}

function buildInitialAskSelection(ask: AskPayload): Record<string, string[]> {
  const initial: Record<string, string[]> = {};
  for (const question of ask.questions) {
    if (question.multi && question.options.length >= 2) {
      const first = question.options[0]?.id;
      const second = question.options[1]?.id;
      initial[question.id] = [first, second].filter(
        (id): id is string => typeof id === "string"
      );
    }
  }
  return initial;
}

function InteractiveAskCard({
  ask,
  initialStepIndex = 0,
  onSubmit,
}: {
  ask: AskPayload;
  initialStepIndex?: number;
  onSubmit: (answers: UserAnswerItem[], skippedAll: boolean) => void;
}) {
  const [stepIndex, setStepIndex] = useState(initialStepIndex);
  const [answersById, setAnswersById] = useState<Record<string, string>>({});
  const [selectedByQuestion, setSelectedByQuestion] = useState<
    Record<string, string[]>
  >(() => buildInitialAskSelection(ask));
  const [customByQuestion, setCustomByQuestion] = useState<
    Record<string, string>
  >({});

  const currentQuestion = ask.questions[stepIndex];

  useEffect(() => {
    if (!currentQuestion) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLElement &&
        (event.target.tagName === "INPUT" ||
          event.target.tagName === "TEXTAREA")
      ) {
        return;
      }
      const selected = selectedByQuestion[currentQuestion.id] ?? [];
      const custom = customByQuestion[currentQuestion.id] ?? "";
      const digit = Number.parseInt(event.key, 10);
      if (digit >= 1 && digit <= currentQuestion.options.length) {
        const opt = currentQuestion.options[digit - 1];
        if (opt) {
          event.preventDefault();
          if (currentQuestion.multi) {
            setSelectedByQuestion((prev) => {
              const current = prev[currentQuestion.id] ?? [];
              const exists = current.includes(opt.id);
              return {
                ...prev,
                [currentQuestion.id]: exists
                  ? current.filter((id) => id !== opt.id)
                  : [...current, opt.id],
              };
            });
          } else {
            setSelectedByQuestion((prev) => ({
              ...prev,
              [currentQuestion.id]: [opt.id],
            }));
            const nextAnswers = {
              ...answersById,
              [currentQuestion.id]: opt.label,
            };
            const nextOpen = ask.questions.findIndex(
              (q, idx) => idx > stepIndex && !nextAnswers[q.id]
            );
            if (nextOpen >= 0) {
              setAnswersById(nextAnswers);
              setStepIndex(nextOpen);
            } else if (ask.questions.every((q) => Boolean(nextAnswers[q.id]))) {
              const collected: UserAnswerItem[] = ask.questions.map(
                (question) => {
                  const value = nextAnswers[question.id] ?? SKIP_LABEL;
                  return {
                    questionId: question.id,
                    question: question.question,
                    answer: value,
                    skipped: value === SKIP_LABEL,
                  };
                }
              );
              onSubmit(
                collected,
                collected.every((item) => item.skipped)
              );
            } else {
              const firstUnanswered = ask.questions.findIndex(
                (q) => !nextAnswers[q.id]
              );
              setAnswersById(nextAnswers);
              if (firstUnanswered >= 0) setStepIndex(firstUnanswered);
            }
          }
        }
        return;
      }
      if (event.key === "Enter" && currentQuestion.multi) {
        const chosenLabels = currentQuestion.options
          .filter((opt) => selected.includes(opt.id))
          .map((opt) => opt.label);
        const trimmed = custom.trim();
        const parts = trimmed ? [...chosenLabels, trimmed] : chosenLabels;
        if (parts.length > 0) {
          event.preventDefault();
          const nextAnswers = {
            ...answersById,
            [currentQuestion.id]: parts.join(", "),
          };
          const nextOpen = ask.questions.findIndex(
            (q, idx) => idx > stepIndex && !nextAnswers[q.id]
          );
          if (nextOpen >= 0) {
            setAnswersById(nextAnswers);
            setStepIndex(nextOpen);
          } else if (ask.questions.every((q) => Boolean(nextAnswers[q.id]))) {
            const collected: UserAnswerItem[] = ask.questions.map(
              (question) => {
                const value = nextAnswers[question.id] ?? SKIP_LABEL;
                return {
                  questionId: question.id,
                  question: question.question,
                  answer: value,
                  skipped: value === SKIP_LABEL,
                };
              }
            );
            onSubmit(
              collected,
              collected.every((item) => item.skipped)
            );
          } else {
            const firstUnanswered = ask.questions.findIndex(
              (q) => !nextAnswers[q.id]
            );
            setAnswersById(nextAnswers);
            if (firstUnanswered >= 0) setStepIndex(firstUnanswered);
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    answersById,
    ask.questions,
    currentQuestion,
    customByQuestion,
    onSubmit,
    selectedByQuestion,
    stepIndex,
  ]);

  if (!currentQuestion) return null;

  const selectedIds = selectedByQuestion[currentQuestion.id] ?? [];
  const customValue = customByQuestion[currentQuestion.id] ?? "";
  const currentAnswer = answersById[currentQuestion.id];

  const finishWithAnswers = (nextAnswers: Record<string, string>) => {
    const collected: UserAnswerItem[] = ask.questions.map((question) => {
      const value = nextAnswers[question.id] ?? SKIP_LABEL;
      const isSkipped = value === SKIP_LABEL;
      return {
        questionId: question.id,
        question: question.question,
        answer: value,
        skipped: isSkipped,
      };
    });
    const skippedAll = collected.every((item) => item.skipped);
    onSubmit(collected, skippedAll);
  };

  const recordAnswer = (value: string) => {
    const nextAnswers = { ...answersById, [currentQuestion.id]: value };
    const nextOpen = ask.questions.findIndex(
      (q, idx) => idx > stepIndex && !nextAnswers[q.id]
    );
    if (nextOpen >= 0) {
      setAnswersById(nextAnswers);
      setStepIndex(nextOpen);
      return;
    }
    const allAnswered = ask.questions.every((q) => Boolean(nextAnswers[q.id]));
    if (allAnswered) {
      finishWithAnswers(nextAnswers);
      return;
    }
    const firstUnanswered = ask.questions.findIndex((q) => !nextAnswers[q.id]);
    setAnswersById(nextAnswers);
    if (firstUnanswered >= 0) {
      setStepIndex(firstUnanswered);
    }
  };

  const handleSubmitMulti = () => {
    const chosenLabels = currentQuestion.options
      .filter((opt) => selectedIds.includes(opt.id))
      .map((opt) => opt.label);
    const trimmed = customValue.trim();
    const parts = trimmed ? [...chosenLabels, trimmed] : chosenLabels;
    if (parts.length > 0) {
      recordAnswer(parts.join(", "));
    }
  };

  const handlePickOption = (optionId: string, optionLabel: string) => {
    if (currentQuestion.multi) {
      setSelectedByQuestion((prev) => {
        const current = prev[currentQuestion.id] ?? [];
        const exists = current.includes(optionId);
        return {
          ...prev,
          [currentQuestion.id]: exists
            ? current.filter((id) => id !== optionId)
            : [...current, optionId],
        };
      });
      return;
    }
    setSelectedByQuestion((prev) => ({
      ...prev,
      [currentQuestion.id]: [optionId],
    }));
    recordAnswer(optionLabel);
  };

  const canSubmitMulti =
    selectedIds.length > 0 || customValue.trim().length > 0;

  return (
    <Ask
      label={ask.label ?? "Вопрос агента"}
      step={stepIndex + 1}
      total={ask.questions.length}
      onPrev={() => setStepIndex((idx) => Math.max(0, idx - 1))}
      onNext={() => {
        if (stepIndex < ask.questions.length - 1 && currentAnswer) {
          setStepIndex((idx) => idx + 1);
        }
      }}
      question={currentQuestion.question}
      multi={Boolean(currentQuestion.multi)}
      options={currentQuestion.options.map((opt) => ({
        label: opt.label,
        sub: opt.sub,
        recommended: opt.recommended,
        selected: currentQuestion.multi
          ? selectedIds.includes(opt.id)
          : currentAnswer === opt.label,
        onSelect: () => handlePickOption(opt.id, opt.label),
      }))}
      customValue={customValue}
      onCustomChange={(value) =>
        setCustomByQuestion((prev) => ({
          ...prev,
          [currentQuestion.id]: value,
        }))
      }
      onCustomKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        const trimmed = customValue.trim();
        if (currentQuestion.multi) {
          handleSubmitMulti();
        } else if (trimmed) {
          recordAnswer(trimmed);
        }
      }}
      customPlaceholder={currentQuestion.customPlaceholder ?? "Свой вариант…"}
      canSubmit={canSubmitMulti}
      onSkip={() => recordAnswer(SKIP_LABEL)}
      onSubmit={currentQuestion.multi ? handleSubmitMulti : undefined}
    />
  );
}

interface ConfirmStepDecision {
  item: ConfirmPayload;
  decision: "allowed-once" | "denied";
  note?: string;
}

function InteractiveConfirmCard({
  items,
  fileMeta,
  onResolve,
}: {
  items: readonly ConfirmPayload[];
  fileMeta?: Readonly<Record<string, string>>;
  onResolve: (decisions: readonly ConfirmStepDecision[]) => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [decisionsById, setDecisionsById] = useState<
    Record<string, ConfirmStepDecision>
  >({});
  const [note, setNote] = useState("");

  const current = items[stepIndex];
  if (!current) return null;

  const trimmedNote = note.trim() || undefined;

  const handleStepDecision = (
    decision: "allowed-once" | "denied",
    overrideNote?: string
  ) => {
    const stepRecord: ConfirmStepDecision = {
      item: current,
      decision,
      note: overrideNote ?? trimmedNote,
    };
    const nextDecisions: Record<string, ConfirmStepDecision> = {
      ...decisionsById,
      [current.id]: stepRecord,
    };
    setDecisionsById(nextDecisions);
    setNote("");
    if (stepIndex < items.length - 1) {
      setStepIndex((idx) => idx + 1);
      return;
    }
    const ordered = items
      .map((item) => nextDecisions[item.id])
      .filter((entry): entry is ConfirmStepDecision => entry !== undefined);
    onResolve(ordered);
  };

  return (
    <Permission
      label={current.label ?? "Нужно разрешение"}
      step={stepIndex + 1}
      total={items.length}
      onPrev={() => setStepIndex((idx) => Math.max(0, idx - 1))}
      onNext={() => {
        if (stepIndex < items.length - 1 && decisionsById[current.id]) {
          setStepIndex((idx) => idx + 1);
        }
      }}
      icon={
        <Tile
          size="md"
          tone={current.danger ? "pdf" : "info"}
          aria-hidden="true"
        >
          <Icon
            name={current.danger ? "trash-2" : "globe"}
            size="md"
            aria-hidden
          />
        </Tile>
      }
      title={current.title}
      subtitle={current.subtitle}
      danger={Boolean(current.danger)}
      files={current.files?.map((file) => ({
        name: file.name,
        meta: fileMeta?.[file.name],
      }))}
      noteValue={note}
      notePlaceholder="Или скажите, что сделать иначе…"
      onNoteChange={setNote}
      onNoteKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        const trimmed = note.trim();
        if (trimmed) {
          handleStepDecision("denied", trimmed);
        }
      }}
      rejectLabel={current.rejectLabel ?? "Отклонить"}
      allowLabel={
        current.allowLabel ?? (current.danger ? "Удалить" : "Разрешить")
      }
      onReject={() => handleStepDecision("denied")}
      onAllow={() => handleStepDecision("allowed-once")}
    />
  );
}

export interface ChatThreadProps {
  chat: ChatThreadRecord;
  scopeLabel?: string;
  sidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  defaultSettingsOpen?: boolean;
  /** Очередь шагов подтверждения (для 2-шагового Confirm.dc.html). */
  confirmQueue?: readonly ConfirmPayload[];
  /** Метаданные файлов в списке подтверждения удаления. */
  confirmFileMeta?: Readonly<Record<string, string>>;
  /** Цитаты стандарта (.msg-quote), вставляемые после первого абзаца сообщения. */
  inlineQuotes?: Readonly<Record<string, string>>;
  /** Верхняя полоса работающего агента в композере (ChatDS.dc.html). */
  showWorkingBand?: boolean;
  /** Верхняя полоса ожидающих правок в композере (ChatDS.dc.html). */
  showFileEditsBand?: boolean;
  /** Вариант правой панели настроек: полная (ChatDS) или разрешения (Confirm). */
  settingsVariant?: "default" | "permissions";
  /** Переопределение подписи оркестратора в панели настроек и композере. */
  orchestratorOverride?: ChatSettingsOrchestratorInfo;
  className?: string;
}

/** Полный интерактивный виджет чата: шапка, живая лента, Ask/Confirm/FileEdits, Composer и панель настроек. */
export function ChatThread({
  chat,
  scopeLabel = "Без папки",
  sidebarOpen = true,
  onToggleSidebar,
  defaultSettingsOpen = false,
  confirmQueue,
  confirmFileMeta,
  inlineQuotes,
  showWorkingBand = false,
  showFileEditsBand = false,
  settingsVariant = "default",
  orchestratorOverride,
  className,
}: ChatThreadProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const [settingsOpen, setSettingsOpen] = useState(defaultSettingsOpen);
  const [agentQuery, setAgentQuery] = useState("");
  const [sourceQuery, setSourceQuery] = useState("");
  // По умолчанию на ChatDS (a1 = m-gost-2) раскрыты трасса и «Сведения о генерации».
  const [openTraces, setOpenTraces] = useState<Record<string, boolean>>(
    (): Record<string, boolean> =>
      chat.id === "chat-gost-arxiv" ? { "m-gost-2": true } : {}
  );
  const [openStepKey, setOpenStepKey] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<
    Record<string, boolean>
  >({});
  const [openGenInfoId, setOpenGenInfoId] = useState<string | null>(() =>
    chat.id === "chat-gost-arxiv" ? "m-gost-2" : null
  );
  const [openFileDiffKeys, setOpenFileDiffKeys] = useState<
    Record<string, boolean>
  >({});
  const [composerEditsOpen, setComposerEditsOpen] = useState(false);
  const [composerEditsDismissed, setComposerEditsDismissed] = useState(false);
  const [editingAskState, setEditingAskState] = useState<{
    messageId: string;
    ask: AskPayload;
    stepIndex: number;
  } | null>(null);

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
  const tickRecording = useComposerStore((state) => state.tickRecording);
  const clearDraftAfterSend = useComposerStore(
    (state) => state.clearDraftAfterSend
  );

  const { data: agents = [] } = useQuery(myAgentsQueryOptions());
  const { data: catalog = [] } = useQuery(modelCatalogQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());

  const sendMessage = useSendMessage();
  const cancelMessage = useCancelMessage();
  const regenerateMessage = useRegenerateMessage();
  const resolveAsk = useResolveAsk();
  const resolveConfirm = useResolveConfirm();
  const streamAbortRef = useRef<AbortController | null>(null);
  const activeAssistantMsgIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isApiEnabled() && isUuid(chat.id)) {
      void markChatReadRemote(chat.id, chat.folderId).catch(() => undefined);
    }
  }, [chat.folderId, chat.id]);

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

  const resolvedOrchestrator: ChatSettingsOrchestratorInfo =
    draft.selectedAgentId === null && orchestratorOverride
      ? orchestratorOverride
      : {
          name: activeAgent?.name ?? "Универсальный",
          role: activeAgent?.description ?? "Оркестратор этого чата",
          initial: agentInitial(activeAgent),
          tone: agentTone(activeAgent),
        };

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
    if (isApiEnabled() && isUuid(chat.id)) {
      const payload = modelId
        ? { model_override: modelId }
        : { clear_model_override: true };
      const req =
        chat.folderId && isUuid(chat.folderId)
          ? updateFolderChatRemote(chat.folderId, chat.id, payload)
          : updateChatRemote(chat.id, payload);
      void req.catch(() => {
        showToast("Не удалось обновить модель чата на сервере");
      });
    }
  };

  const handleSend = (overrideText?: string) => {
    const prompt = (overrideText ?? draft.text).trim();
    if (!prompt && draft.mentions.length === 0) return;
    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;
    activeAssistantMsgIdRef.current = null;

    sendMessage.mutate({
      chatId: chat.id,
      text: prompt,
      mentions: draft.mentions,
      modelLabel,
      agentId: activeAgent?.id,
      agentName: resolvedOrchestrator.name,
      agentInitial: resolvedOrchestrator.initial,
      agentTone: resolvedOrchestrator.tone,
      signal: controller.signal,
      onCancelableMessageId: (messageId) => {
        activeAssistantMsgIdRef.current = messageId;
      },
    });
    if (overrideText === undefined) {
      clearDraftAfterSend(chat.id);
    }
  };

  const hasActiveExternalStream = usePendingChatStore((state) =>
    Boolean(state.activeStreams[chat.id])
  );

  const handleStop = () => {
    streamAbortRef.current?.abort();
    streamAbortRef.current = null;
    const externalMessageId = usePendingChatStore
      .getState()
      .cancelActiveStream(chat.id);
    const activeMessageId =
      activeAssistantMsgIdRef.current ?? externalMessageId;
    if (isApiEnabled() && activeMessageId) {
      cancelMessage.mutate({ chatId: chat.id, messageId: activeMessageId });
    }
    activeAssistantMsgIdRef.current = null;
  };

  const handleRegenerate = (messageId: string, fallbackPrompt: string) => {
    if (!isApiEnabled() || !isUuid(chat.id) || !isUuid(messageId)) {
      handleSend(fallbackPrompt);
      return;
    }
    streamAbortRef.current?.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;
    activeAssistantMsgIdRef.current = messageId;
    regenerateMessage.mutate({
      chatId: chat.id,
      messageId,
      signal: controller.signal,
      onCancelableMessageId: (id) => {
        activeAssistantMsgIdRef.current = id;
      },
    });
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

  // Ищем активный запрос Ask или Confirm для рендера в .chat-dock вместо Composer.
  let pendingAskEntry: { messageId: string; ask: AskPayload } | null = null;
  let lastAskEntry: { messageId: string; ask: AskPayload } | null = null;
  let pendingConfirmEntry: {
    messageId: string;
    confirm: ConfirmPayload;
  } | null = null;

  for (const msg of chat.messages) {
    if (msg.role !== "assistant") continue;
    if (msg.ask) {
      lastAskEntry = { messageId: msg.id, ask: msg.ask };
      if (msg.ask.status === "pending") {
        pendingAskEntry = { messageId: msg.id, ask: msg.ask };
      }
    }
    if (msg.confirm?.status === "pending") {
      pendingConfirmEntry = { messageId: msg.id, confirm: msg.confirm };
    }
  }

  const activeAsk = editingAskState
    ? {
        messageId: editingAskState.messageId,
        ask: editingAskState.ask,
        initialStepIndex: editingAskState.stepIndex,
      }
    : pendingAskEntry
      ? {
          messageId: pendingAskEntry.messageId,
          ask: pendingAskEntry.ask,
          initialStepIndex: 0,
        }
      : null;

  const activeConfirm = !activeAsk ? pendingConfirmEntry : null;
  const activeConfirmItems: readonly ConfirmPayload[] = activeConfirm
    ? confirmQueue && confirmQueue.length > 0
      ? confirmQueue
      : [activeConfirm.confirm]
    : [];

  const headerStatusLabel = activeConfirm
    ? "Ждёт вашего разрешения"
    : activeAsk
      ? "Ждёт вашего ответа"
      : undefined;

  const handleContainerKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>
  ) => {
    if (!activeConfirm) return;
    if (event.key === "Escape") {
      event.preventDefault();
      resolveConfirm.mutate({
        chatId: chat.id,
        messageId: activeConfirm.messageId,
        permissionId: activeConfirm.confirm.permissionId,
        decision: "denied",
        modelLabel,
        agentName: resolvedOrchestrator.name,
        agentInitial: resolvedOrchestrator.initial,
        agentTone: resolvedOrchestrator.tone,
      });
      return;
    }
    if (
      event.target instanceof HTMLElement &&
      (event.target.tagName === "INPUT" || event.target.tagName === "TEXTAREA")
    ) {
      return;
    }
    if (event.key === "Enter" && activeConfirmItems.length === 1) {
      event.preventDefault();
      resolveConfirm.mutate({
        chatId: chat.id,
        messageId: activeConfirm.messageId,
        permissionId: activeConfirm.confirm.permissionId,
        decision: "allowed-once",
        modelLabel,
        agentName: resolvedOrchestrator.name,
        agentInitial: resolvedOrchestrator.initial,
        agentTone: resolvedOrchestrator.tone,
      });
    }
  };

  const renderUserMessage = (msg: UserMessage) => (
    <Message
      key={msg.id}
      role="user"
      aria-label={msg.answers ? "Ваши ответы" : undefined}
      quote={msg.quote}
      answers={msg.answers?.map((item, idx) => ({
        q: item.question,
        a: item.answer,
        skip: item.skipped,
        onEdit: lastAskEntry
          ? () =>
              setEditingAskState({
                messageId: lastAskEntry.messageId,
                ask: lastAskEntry.ask,
                stepIndex: idx,
              })
          : undefined,
      }))}
    >
      {msg.answers
        ? undefined
        : msg.segments && msg.segments.length > 0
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

  const renderAssistantMessage = (msg: AssistantMessage, msgIndex: number) => {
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

    const traceOpen = Boolean(openTraces[msg.id]);
    const showTraceDots = Boolean(msg.trace && msg.trace.steps.length > 2);

    const allCitations = msg.citations ?? [];
    const sourcesExpanded = Boolean(expandedSources[msg.id]);
    const hasSourcesOverflow = allCitations.length > 2;
    const shownCitations =
      hasSourcesOverflow && !sourcesExpanded
        ? allCitations.slice(0, 2)
        : allCitations;
    const sourceChips =
      allCitations.length > 0
        ? [
            ...shownCitations.map((citation) => ({
              tile: (
                <span className="inline-flex h-[var(--status)] items-center justify-center rounded-sm bg-cite-tint px-[var(--space-1-5)] font-mono text-[length:var(--text-2xs)] leading-none font-medium text-cite before:content-['['] after:content-[']']">
                  {citation.index}
                </span>
              ),
              name: citation.title,
              where: citation.where,
              onClick: () => handleNavigateCitation(citation),
            })),
            ...(hasSourcesOverflow
              ? [
                  {
                    name: sourcesExpanded
                      ? "− свернуть"
                      : `+ ещё ${allCitations.length - 2}`,
                    onClick: () =>
                      setExpandedSources((prev) => ({
                        ...prev,
                        [msg.id]: !prev[msg.id],
                      })),
                  },
                ]
              : []),
          ]
        : undefined;

    const prevMessage = msgIndex > 0 ? chat.messages[msgIndex - 1] : undefined;
    const retryPrompt =
      prevMessage?.role === "user"
        ? prevMessage.text
        : "Повторить последний запрос";

    // В ChatDS.dc.html модель в шапке ответа идёт цветом subtle, а «· 14:02 · 14 с» — faint.
    const headMeta = msg.head?.meta;
    const isChatDsSplitMeta =
      chat.id === "chat-gost-arxiv" &&
      typeof headMeta === "string" &&
      headMeta.includes(" · ");
    const [headModelPart, ...headWhenParts] = isChatDsSplitMeta
      ? headMeta.split(" · ")
      : [];
    const headWhenJoined = headWhenParts.join(" · ");

    const headProp = msg.head ? (
      isChatDsSplitMeta ? (
        <div className="flex items-center gap-[var(--space-2)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
          <Tile size="sm" tone={msg.head.tone} aria-hidden="true">
            {msg.head.initial}
          </Tile>
          <strong className="font-semibold text-ink">{msg.head.name}</strong>
          <span>{headModelPart}</span>
          <span className="text-faint">·</span>
          <span className="text-faint">{headWhenJoined}</span>
        </div>
      ) : (
        {
          tile: (
            <Tile size="sm" tone={msg.head.tone} aria-hidden="true">
              {msg.head.initial}
            </Tile>
          ),
          name: msg.head.name,
          meta: msg.head.meta,
        }
      )
    ) : undefined;

    const inlineQuote = inlineQuotes?.[msg.id];
    const isWriting = msg.status === "writing";
    const showActions = msg.status === "ready" && !msg.ask && !msg.confirm;

    return (
      <div key={msg.id} className="flex flex-col gap-[var(--space-3)]">
        <Message
          role="assistant"
          compact={msg.compact}
          head={headProp}
          trace={
            msg.trace
              ? {
                  label: msg.trace.label,
                  meta: msg.trace.meta,
                  working: msg.trace.working,
                  open: traceOpen,
                  interactive: true,
                  dots: showTraceDots
                    ? buildTraceDots(msg.trace.steps)
                    : undefined,
                  onToggle: () =>
                    setOpenTraces((prev) => ({
                      ...prev,
                      [msg.id]: !prev[msg.id],
                    })),
                  steps: msg.trace.steps.map((step) => {
                    const stepKey = `${msg.id}:${step.id}`;
                    const stepExpanded = openStepKey === stepKey;
                    return {
                      tone: step.tone,
                      label: step.label,
                      sub: step.summary,
                      dur: step.durationLabel,
                      detail: stepExpanded ? step.detail : undefined,
                      onToggle: step.detail
                        ? () =>
                            setOpenStepKey((prev) =>
                              prev === stepKey ? null : stepKey
                            )
                        : undefined,
                    };
                  }),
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
          sources={sourceChips}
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
            showActions ? (
              <>
                <IconButton
                  size="sm"
                  label="Копировать"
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
                    showToast("Скопировано");
                  }}
                >
                  <Icon name="copy" size="sm" aria-hidden />
                </IconButton>
                <IconButton
                  size="sm"
                  label="Ответить заново"
                  onClick={() => handleRegenerate(msg.id, retryPrompt)}
                >
                  <Icon name="rotate-cw" size="sm" aria-hidden />
                </IconButton>
                {msg.generationInfo ? (
                  <IconButton
                    size="sm"
                    active={openGenInfoId === msg.id}
                    aria-expanded={openGenInfoId === msg.id}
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
                onClose={() => setOpenGenInfoId(null)}
              />
            ) : undefined
          }
        >
          {isWriting && msg.blocks.length === 0 ? (
            <p className="m-0">
              <MessageCaret />
            </p>
          ) : null}
          {msg.blocks.map((block, blockIndex) => {
            const isLastBlock = blockIndex === msg.blocks.length - 1;
            const node =
              block.type === "code" ? (
                <MessageCode key={`code-${blockIndex}`}>
                  {block.text}
                </MessageCode>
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
                  {isWriting && isLastBlock ? <MessageCaret /> : null}
                </p>
              );

            if (inlineQuote && blockIndex === 0) {
              return (
                <Fragment key={`bq-wrap-${blockIndex}`}>
                  {node}
                  <blockquote>{inlineQuote}</blockquote>
                </Fragment>
              );
            }
            return node;
          })}
        </Message>

        {msg.delegatedReply ? (
          <Message
            role="assistant"
            delegated
            head={{
              tile: (
                <Tile size="sm" tone={msg.delegatedReply.head.tone}>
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
      </div>
    );
  };

  const isChatDs = chat.id === "chat-gost-arxiv";

  return (
    <div
      onKeyDown={handleContainerKeyDown}
      className={cn("flex min-h-0 flex-1 bg-bg", className)}
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <ChatHeader
          title={chat.title}
          scopeLabel={scopeLabel}
          status={chat.status}
          statusLabel={headerStatusLabel}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={onToggleSidebar}
          settingsOpen={settingsOpen}
          onToggleSettings={() => setSettingsOpen((open) => !open)}
        />

        <h1 className="sr-only">{chat.title}</h1>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[var(--space-4)] pt-[var(--space-6)] pb-[var(--space-4)]">
          <div className="mx-auto flex w-full max-w-[var(--column-w)] flex-col gap-[var(--space-5)] [&_.text-faint]:text-subtle">
            {chat.messages.map((msg, idx) =>
              msg.role === "user"
                ? renderUserMessage(msg)
                : renderAssistantMessage(msg, idx)
            )}
          </div>
        </div>

        <div className="shrink-0 bg-bg px-[var(--space-4)] pt-[var(--space-2)] pb-[var(--space-4)]">
          <div className="relative mx-auto w-full max-w-[var(--column-w)]">
            {activeAsk ? (
              <InteractiveAskCard
                key={`${activeAsk.messageId}-${activeAsk.initialStepIndex}`}
                ask={activeAsk.ask}
                initialStepIndex={activeAsk.initialStepIndex}
                onSubmit={(answers, skipped) => {
                  setEditingAskState(null);
                  resolveAsk.mutate({
                    chatId: chat.id,
                    messageId: activeAsk.messageId,
                    answers,
                    skipped,
                    modelLabel,
                    agentName: resolvedOrchestrator.name,
                    agentInitial: resolvedOrchestrator.initial,
                    agentTone: resolvedOrchestrator.tone,
                  });
                }}
              />
            ) : activeConfirm ? (
              <InteractiveConfirmCard
                key={activeConfirm.messageId}
                items={activeConfirmItems}
                fileMeta={confirmFileMeta}
                onResolve={(decisions) => {
                  for (const entry of decisions) {
                    resolveConfirm.mutate({
                      chatId: chat.id,
                      messageId: activeConfirm.messageId,
                      permissionId: entry.item.permissionId,
                      decision: entry.decision,
                      note: entry.note,
                      modelLabel,
                      agentName: resolvedOrchestrator.name,
                      agentInitial: resolvedOrchestrator.initial,
                      agentTone: resolvedOrchestrator.tone,
                    });
                  }
                }}
              />
            ) : (
              <>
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
                        if (isApiEnabled() && isUuid(chat.id) && isUuid(id)) {
                          queryClient.setQueryData<ChatThreadRecord>(
                            chatKeys.detail(chat.id),
                            (current) =>
                              current ? { ...current, agentId: id } : current
                          );
                          const req =
                            chat.folderId && isUuid(chat.folderId)
                              ? updateFolderChatRemote(chat.folderId, chat.id, {
                                  agent_id: id,
                                })
                              : updateChatRemote(chat.id, { agent_id: id });
                          void req.catch((error: unknown) => {
                            showToast(
                              error instanceof Error
                                ? error.message
                                : "Не удалось сменить агента чата"
                            );
                          });
                        }
                      }}
                      footerActions={[
                        {
                          icon: "agents",
                          label: "Мои агенты",
                          onClick: () => router.push(routes.agents),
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
                            onSelect: () => {
                              if (
                                isApiEnabled() &&
                                draft.activePicker === "source"
                              ) {
                                const nextSourceIds = Array.from(
                                  new Set([...(chat.sourceIds ?? []), src.id])
                                );
                                queryClient.setQueryData<ChatThreadRecord>(
                                  chatKeys.detail(chat.id),
                                  (current) =>
                                    current
                                      ? { ...current, sourceIds: nextSourceIds }
                                      : current
                                );
                                setActivePicker(chat.id, "none");
                                if (isUuid(chat.id)) {
                                  const payload = {
                                    source_ids: nextSourceIds.filter(isUuid),
                                  };
                                  const req =
                                    chat.folderId && isUuid(chat.folderId)
                                      ? updateFolderChatRemote(
                                          chat.folderId,
                                          chat.id,
                                          payload
                                        )
                                      : updateChatRemote(chat.id, payload);
                                  void req
                                    .then(() => {
                                      showToast(
                                        `Источник «${src.name}» добавлен в чат`
                                      );
                                    })
                                    .catch((error: unknown) => {
                                      showToast(
                                        error instanceof Error
                                          ? error.message
                                          : "Не удалось добавить источник в чат"
                                      );
                                    });
                                }
                                return;
                              }
                              handleSelectMention({
                                kind: "source",
                                sourceId: src.id,
                                label: `#${src.name}`,
                              });
                            },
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
                    if (
                      event.key === "Escape" &&
                      draft.activePicker !== "none"
                    ) {
                      setActivePicker(chat.id, "none");
                      return;
                    }
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSend();
                    }
                  }}
                  mirrorSegments={mirrorSegments}
                  placeholder={
                    isChatDs
                      ? "Напишите сообщение или # для базы знаний, источника…"
                      : "Спросите что-нибудь… # — документ, база или #Вся библиотека"
                  }
                  inputAriaLabel="Сообщение агенту"
                  workingAgents={
                    showWorkingBand
                      ? [
                          {
                            id: "norm-controller",
                            initial: "Н",
                            tone: "wait",
                            name: "Нормоконтролёр",
                            task: "проверяет список литературы",
                          },
                        ]
                      : undefined
                  }
                  bands={
                    showFileEditsBand && !composerEditsDismissed ? (
                      <div className="flex flex-col gap-[var(--space-2)] border-b border-line p-[var(--space-1-5)]">
                        <div className="flex min-h-[var(--control-sm)] min-w-0 items-center gap-[var(--space-2)] px-[var(--space-2)]">
                          <button
                            type="button"
                            aria-expanded={composerEditsOpen}
                            aria-label="Правки, 2 файла"
                            onClick={() =>
                              setComposerEditsOpen((open) => !open)
                            }
                            className="flex min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] whitespace-nowrap text-ink"
                          >
                            <Icon
                              name="chevron-right"
                              size="sm"
                              className={cn(
                                "shrink-0",
                                composerEditsOpen && "rotate-90"
                              )}
                              aria-hidden
                            />
                            <span
                              aria-hidden="true"
                              className="size-[var(--space-2)] shrink-0 rounded-pill bg-wait"
                            />
                            <span className="min-w-0 truncate">2 файла</span>
                          </button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setComposerEditsDismissed(true)}
                            className="shrink-0 rounded-pill whitespace-nowrap"
                          >
                            Отклонить все
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setComposerEditsDismissed(true)}
                            className="shrink-0 rounded-pill whitespace-nowrap"
                          >
                            Принять все
                          </Button>
                        </div>
                        {composerEditsOpen ? (
                          <div className="flex flex-col gap-[var(--space-0-5)]">
                            {COMPOSER_PENDING_FILES.map((file) => (
                              <div
                                key={file.id}
                                className="box-border flex min-h-[var(--control-sm)] items-center gap-[var(--space-2)] rounded-sm pr-[var(--space-1)] pl-[var(--space-2)] text-ui-row text-subtle hover:bg-hover"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    router.push(
                                      routes.document(file.documentId)
                                    )
                                  }
                                  className="flex h-[var(--control-sm)] min-w-0 flex-1 cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent p-0 text-left font-sans text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-ink"
                                >
                                  <Icon
                                    name="file-text"
                                    size="md"
                                    className="shrink-0"
                                    aria-hidden
                                  />
                                  <span className="min-w-0 flex-1 truncate">
                                    {file.path}
                                  </span>
                                  <span className="inline-flex items-center gap-[var(--space-1-5)] font-mono text-[length:var(--text-xs)]">
                                    <span className="text-[var(--diff-add)]">
                                      {file.add}
                                    </span>
                                    <span className="text-[var(--diff-del)]">
                                      {file.del}
                                    </span>
                                  </span>
                                </button>
                                <span className="inline-flex shrink-0 items-center gap-0">
                                  <IconButton
                                    size="sm"
                                    label="Принять изменения в файле"
                                    tooltip={false}
                                    onClick={() =>
                                      setComposerEditsDismissed(true)
                                    }
                                    className="size-[var(--status)]"
                                  >
                                    <Icon name="check" size="sm" aria-hidden />
                                  </IconButton>
                                  <IconButton
                                    size="sm"
                                    label="Отклонить изменения в файле"
                                    tooltip={false}
                                    onClick={() =>
                                      setComposerEditsDismissed(true)
                                    }
                                    className="size-[var(--status)]"
                                  >
                                    <Icon name="close" size="sm" aria-hidden />
                                  </IconButton>
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : undefined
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
                  modelTrigger={
                    isChatDs
                      ? undefined
                      : {
                          overrideLabel: overrideModelEntry?.name ?? null,
                          expanded: draft.activePicker === "model",
                          onClick: () =>
                            setActivePicker(
                              chat.id,
                              draft.activePicker === "model" ? "none" : "model"
                            ),
                          onReset: () => handleSetChatModel(null),
                        }
                  }
                  agentChip={{
                    initial: resolvedOrchestrator.initial,
                    tone: resolvedOrchestrator.tone,
                    name: resolvedOrchestrator.name,
                    expanded: draft.activePicker === "agent",
                    onClick: () =>
                      setActivePicker(
                        chat.id,
                        draft.activePicker === "agent" ? "none" : "agent"
                      ),
                  }}
                  onSend={() => handleSend()}
                  onStop={handleStop}
                  isStreaming={
                    sendMessage.isPending ||
                    regenerateMessage.isPending ||
                    hasActiveExternalStream
                  }
                  sendDisabled={
                    sendMessage.isPending ||
                    regenerateMessage.isPending ||
                    hasActiveExternalStream
                  }
                />
              </>
            )}
          </div>
        </div>
      </div>

      {settingsOpen ? (
        <ChatSettingsPanel
          chat={chat}
          variant={settingsVariant}
          orchestrator={resolvedOrchestrator}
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
