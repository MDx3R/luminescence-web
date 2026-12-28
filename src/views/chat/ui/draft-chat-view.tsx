"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  agentHueToTileTone,
  myAgentsQueryOptions,
  type AgentRecord,
} from "@/entities/agent";
import {
  appendAssistantMessage,
  chatKeys,
  createChatRemote,
  generateMockReply,
  sendAndStreamReplyIntoCache,
  toChatSummary,
  upsertChatSummary,
  type ChatSummary,
  type ChatThread,
  type MessageMention,
} from "@/entities/chat";
import {
  addChatToFolder,
  createFolderChatRemote,
  folderKeys,
  FolderPicker,
  folderTreeQueryOptions,
  type FolderTone,
  type FolderTree,
} from "@/entities/folder";
import {
  AUTO_MODEL_ID,
  modelCatalogQueryOptions,
  ModelPicker,
} from "@/entities/model";
import { SourcePicker, sourcesQueryOptions } from "@/entities/source";
import {
  AgentPicker,
  Composer,
  formatRecordingDuration,
  type ComposerDraftSegment,
} from "@/features/send-message";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Tile, type TileTone } from "@/shared/ui/tile";
import { ChatHeader } from "@/widgets/chat-thread";
import { useWorkspaceSidebarState } from "@/widgets/workspace-shell";

const NO_FOLDER_ID = "none";
const NO_FOLDER_LABEL = "Без папки";

type DraftPickerKind =
  | "none"
  | "folder"
  | "agent"
  | "model"
  | "source"
  | "mention-agent"
  | "mention-source";

interface FolderChoice {
  id: string;
  name: string;
  tone: FolderTone;
  loose: boolean;
}

let draftChatSeq = 0;

function nextDraftChatId(): string {
  draftChatSeq += 1;
  return `chat-draft-${draftChatSeq}`;
}

function agentInitial(agent: AgentRecord | undefined): string {
  if (!agent) return "У";
  if (agent.icon.kind === "letter") return agent.icon.letter;
  return agent.name.slice(0, 1).toUpperCase();
}

function agentTone(agent: AgentRecord | undefined): TileTone {
  if (!agent || agent.icon.kind === "photo") return "folder";
  return agentHueToTileTone(agent.icon.hue);
}

function deriveDraftTitle(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (clean.length <= 56) return clean;
  return `${clean.slice(0, 53).trimEnd()}…`;
}

export interface DraftChatViewProps {
  initialFolderId?: string | null;
  initialAgentId?: string;
  initialModelId?: string | null;
  initialPrompt?: string;
  className?: string;
}

/** Экран черновика чата (/chats/new): создаёт реальный чат при первой отправке и переходит на /chats/:id. */
export function DraftChatView({
  initialFolderId,
  initialAgentId,
  initialModelId,
  initialPrompt,
  className,
}: DraftChatViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const showToast = useToastStore((state) => state.showToast);

  const { sidebarOpen, toggleSidebar } = useWorkspaceSidebarState();

  const { data: folderTree } = useQuery(folderTreeQueryOptions());
  const { data: agents = [] } = useQuery(myAgentsQueryOptions());
  const { data: catalog = [] } = useQuery(modelCatalogQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());

  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    () => initialFolderId ?? searchParams.get("folder") ?? NO_FOLDER_ID
  );
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(
    () => initialAgentId ?? searchParams.get("agent") ?? null
  );
  const [modelOverride, setModelOverride] = useState<string | null>(
    () => initialModelId ?? searchParams.get("model") ?? null
  );
  const [draft, setDraft] = useState<string>(
    () => initialPrompt ?? searchParams.get("prompt") ?? ""
  );
  const [mentions, setMentions] = useState<MessageMention[]>([]);
  const [allLibrary, setAllLibrary] = useState(false);
  const [activePicker, setActivePicker] = useState<DraftPickerKind>("none");
  const [folderQuery, setFolderQuery] = useState("");
  const [agentQuery, setAgentQuery] = useState("");
  const [sourceQuery, setSourceQuery] = useState("");
  const [recording, setRecording] = useState<{
    active: boolean;
    elapsedSeconds: number;
  }>({ active: false, elapsedSeconds: 0 });

  useEffect(() => {
    if (!recording.active) return;
    const timer = window.setInterval(() => {
      setRecording((prev) =>
        prev.active
          ? { active: true, elapsedSeconds: prev.elapsedSeconds + 1 }
          : prev
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [recording.active]);

  const folderOptions: FolderChoice[] = [
    {
      id: NO_FOLDER_ID,
      name: NO_FOLDER_LABEL,
      tone: "slate",
      loose: true,
    },
    ...(folderTree?.folders ?? []).map((folder) => ({
      id: folder.id,
      name: folder.name,
      tone: folder.tone ?? "folder",
      loose: false,
    })),
  ];

  const activeFolder: FolderChoice = folderOptions.find(
    (item) => item.id === selectedFolderId
  ) ??
    folderOptions[0] ?? {
      id: NO_FOLDER_ID,
      name: NO_FOLDER_LABEL,
      tone: "slate",
      loose: true,
    };

  const activeAgent =
    agents.find((agent) => agent.id === selectedAgentId) ?? agents[0];

  const overrideModelEntry =
    modelOverride && modelOverride !== AUTO_MODEL_ID
      ? catalog.find((entry) => entry.id === modelOverride)
      : undefined;
  const modelLabel = overrideModelEntry?.name ?? "Sonnet 5.5";

  const filteredFolders = folderOptions.filter((item) =>
    item.name.toLowerCase().includes(folderQuery.trim().toLowerCase())
  );
  const filteredAgents = agents.filter((agent) =>
    agent.name.toLowerCase().includes(agentQuery.trim().toLowerCase())
  );
  const filteredSources = sources.filter((source) =>
    source.name.toLowerCase().includes(sourceQuery.trim().toLowerCase())
  );

  const mirrorSegments: ComposerDraftSegment[] | undefined =
    mentions.length > 0
      ? [
          ...mentions.map((mention) => ({
            type:
              mention.kind === "agent"
                ? ("agent" as const)
                : ("source" as const),
            text: mention.label,
          })),
          ...(draft ? [{ text: ` ${draft}` }] : []),
        ]
      : undefined;

  const handleTextChange = (nextValue: string) => {
    setDraft(nextValue);
    if (nextValue.endsWith("@")) {
      setActivePicker("mention-agent");
    } else if (nextValue.endsWith("#")) {
      setActivePicker("mention-source");
    }
  };

  const handleSelectMention = (mention: MessageMention) => {
    setDraft((prev) => prev.replace(/[@#]$/, ""));
    setMentions((prev) => [...prev, mention]);
    setActivePicker("none");
  };

  const handleCreateAndSend = (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? draft).trim();
    if (!prompt && mentions.length === 0) return;

    const createdAt = getNow();
    const folderId = activeFolder.loose ? null : activeFolder.id;
    const chatTitle = deriveDraftTitle(prompt || "Новый чат");
    const resolvedAgentId = activeAgent?.id ?? "universal";
    const resolvedAgentName = activeAgent?.name ?? "Универсальный";
    const resolvedAgentInitial = agentInitial(activeAgent);
    const resolvedAgentTone = agentTone(activeAgent);
    const currentMentions = mentions;

    const hydrateAndNavigate = (newChatId: string) => {
      const newThread: ChatThread = {
        id: newChatId,
        title: chatTitle,
        folderId,
        agentId: resolvedAgentId,
        modelOverride,
        status: "working",
        updatedAt: createdAt,
        temporaryPermissions: [],
        messages: [
          {
            id: `${newChatId}-user-1`,
            role: "user",
            createdAt,
            text: prompt,
            segments:
              currentMentions.length > 0
                ? [
                    ...currentMentions.map((mention) => ({
                      type: "mention" as const,
                      mention,
                    })),
                    ...(prompt
                      ? [{ type: "text" as const, text: ` ${prompt}` }]
                      : []),
                  ]
                : undefined,
          },
        ],
      };

      const summary = toChatSummary(newThread);
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(newChatId),
        newThread
      );
      queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
        upsertChatSummary(list ?? [], summary)
      );
      if (folderId) {
        queryClient.setQueryData<ChatSummary[]>(
          chatKeys.byFolder(folderId),
          (list) => upsertChatSummary(list ?? [], summary)
        );
      }
      queryClient.setQueryData<FolderTree>(folderKeys.tree(), (tree) =>
        tree
          ? addChatToFolder(tree, folderId, {
              kind: "chat",
              id: newChatId,
              name: newThread.title,
              status: "running",
              lastActivityAt: createdAt,
            })
          : tree
      );

      router.replace(routes.chat(newChatId));
    };

    setDraft("");
    setMentions([]);
    setActivePicker("none");

    if (isApiEnabled()) {
      const remoteAgentId = isUuid(resolvedAgentId) ? resolvedAgentId : null;
      const createPromise =
        folderId && isUuid(folderId)
          ? createFolderChatRemote(folderId, {
              title: chatTitle,
              agent_id: remoteAgentId,
              model_override:
                modelOverride && modelOverride !== AUTO_MODEL_ID
                  ? modelOverride
                  : null,
              all_library: allLibrary,
            })
          : createChatRemote({
              title: chatTitle,
              agent_id: remoteAgentId,
              model_override:
                modelOverride && modelOverride !== AUTO_MODEL_ID
                  ? modelOverride
                  : null,
              all_library: allLibrary,
            });

      void createPromise
        .then(async ({ chat_id: serverChatId }) => {
          hydrateAndNavigate(serverChatId);
          await sendAndStreamReplyIntoCache({
            queryClient,
            chatId: serverChatId,
            content: prompt,
            agentId: resolvedAgentId,
            agentName: resolvedAgentName,
            agentInitial: resolvedAgentInitial,
            agentTone: resolvedAgentTone,
            modelLabel,
          });
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error ? error.message : "Не удалось создать чат"
          );
        });
      return;
    }

    const newChatId = nextDraftChatId();
    hydrateAndNavigate(newChatId);

    void generateMockReply({
      replyId: `${newChatId}-assistant-1`,
      prompt,
      mentions: currentMentions,
      modelLabel,
      agentName: resolvedAgentName,
      agentInitial: resolvedAgentInitial,
      agentTone: resolvedAgentTone,
    }).then((reply) => {
      queryClient.setQueryData<ChatThread>(
        chatKeys.detail(newChatId),
        (current) => {
          if (!current) return current;
          const updated = appendAssistantMessage(current, reply);
          const updatedSummary = toChatSummary(updated);
          queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
            list ? upsertChatSummary(list, updatedSummary) : list
          );
          if (updated.folderId) {
            queryClient.setQueryData<ChatSummary[]>(
              chatKeys.byFolder(updated.folderId),
              (list) => (list ? upsertChatSummary(list, updatedSummary) : list)
            );
          }
          return updated;
        }
      );
    });
  };

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col bg-bg", className)}>
      <ChatHeader
        title="Новый чат"
        scopeLabel={activeFolder.name}
        status="idle"
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
      />

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-[var(--space-6)] text-center max-md:px-[var(--space-4)]">
        <div className="flex max-w-[var(--column-w)] flex-col items-center gap-[var(--space-2)]">
          <h1 className="m-0 text-[length:var(--text-xl)] leading-[var(--leading-tight)] font-semibold text-ink">
            Новый чат
          </h1>
          <p className="m-0 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-subtle">
            Напишите сообщение, чтобы начать диалог с агентом.
          </p>
        </div>
      </div>

      <div className="shrink-0 px-[var(--space-6)] pt-[var(--space-2)] pb-[var(--space-5)] max-md:px-[var(--space-4)] max-md:pb-[var(--space-3)]">
        <div className="relative mx-auto w-full max-w-[var(--column-w)]">
          {activePicker === "folder" ? (
            <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
              <FolderPicker
                ariaLabel="Где создать чат"
                query={folderQuery}
                onQueryChange={setFolderQuery}
                searchPlaceholder="Найти папку…"
                groups={[
                  {
                    items: filteredFolders.map((folder) => ({
                      id: folder.id,
                      name: folder.name,
                      tone: folder.tone,
                      loose: folder.loose,
                      active: folder.id === activeFolder.id,
                      onSelect: () => {
                        setSelectedFolderId(folder.id);
                        setFolderQuery("");
                        setActivePicker("none");
                      },
                    })),
                  },
                ]}
              />
            </div>
          ) : null}

          {activePicker === "agent" ? (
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
                  setSelectedAgentId(id);
                  setAgentQuery("");
                  setActivePicker("none");
                }}
              />
            </div>
          ) : null}

          {activePicker === "mention-agent" ? (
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
                  const target = agents.find((agent) => agent.id === id);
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

          {activePicker === "source" || activePicker === "mention-source" ? (
            <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
              <SourcePicker
                variant={
                  activePicker === "mention-source" ? "mention" : "default"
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
                  !allLibrary ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setDraft((prev) => prev.replace(/(^|\s)#$/, "$1"));
                        setAllLibrary(true);
                        setActivePicker("none");
                      }}
                    >
                      Вся библиотека
                    </Button>
                  ) : (
                    "Ищет по всей библиотеке"
                  )
                }
                onDone={() => setActivePicker("none")}
              />
            </div>
          ) : null}

          {activePicker === "model" ? (
            <div className="absolute bottom-[calc(100%+var(--space-2))] left-0 z-40">
              <ModelPicker
                ariaLabel="Модель для этого чата"
                autoOption={{
                  name: "По агенту",
                  sub: "Наследовать модель оркестратора",
                  selected: !overrideModelEntry,
                  onSelect: () => {
                    setModelOverride(null);
                    setActivePicker("none");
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
                        setModelOverride(entry.id);
                        setActivePicker("none");
                      },
                    })),
                  },
                ]}
              />
            </div>
          ) : null}

          <Composer
            autoFocus
            value={draft}
            onChange={handleTextChange}
            onKeyDown={(event) => {
              if (event.key === "Escape" && activePicker !== "none") {
                event.preventDefault();
                setActivePicker("none");
                return;
              }
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                handleCreateAndSend();
              }
            }}
            mirrorSegments={mirrorSegments}
            placeholder="Спросить или позвать @агента…"
            inputAriaLabel="Сообщение агенту"
            recording={
              recording.active
                ? {
                    duration: formatRecordingDuration(recording.elapsedSeconds),
                    onCancel: () =>
                      setRecording({ active: false, elapsedSeconds: 0 }),
                    onDone: () => {
                      setRecording({ active: false, elapsedSeconds: 0 });
                      setDraft((prev) =>
                        prev
                          ? `${prev} Проверь оформление ссылок по ГОСТ`
                          : "Проверь оформление ссылок по ГОСТ"
                      );
                    },
                    onSend: () => {
                      setRecording({ active: false, elapsedSeconds: 0 });
                      handleCreateAndSend("Проверь оформление ссылок по ГОСТ");
                    },
                  }
                : undefined
            }
            onAttach={() =>
              setActivePicker((prev) => (prev === "source" ? "none" : "source"))
            }
            folderChip={{
              label: activeFolder.name,
              onClick: () =>
                setActivePicker((prev) =>
                  prev === "folder" ? "none" : "folder"
                ),
            }}
            allLibraryChip={
              allLibrary
                ? {
                    label: "Вся библиотека",
                    closeLabel: "Убрать «Вся библиотека»",
                    onClose: () => setAllLibrary(false),
                  }
                : undefined
            }
            modelTrigger={{
              overrideLabel: overrideModelEntry?.name ?? null,
              expanded: activePicker === "model",
              onClick: () =>
                setActivePicker((prev) =>
                  prev === "model" ? "none" : "model"
                ),
              onReset: () => setModelOverride(null),
            }}
            agentChip={{
              initial: agentInitial(activeAgent),
              tone: agentTone(activeAgent),
              name: activeAgent?.name ?? "Универсальный",
              expanded: activePicker === "agent",
              onClick: () =>
                setActivePicker((prev) =>
                  prev === "agent" ? "none" : "agent"
                ),
            }}
            onMic={() =>
              setRecording((prev) => ({
                active: !prev.active,
                elapsedSeconds: 0,
              }))
            }
            onSend={() => handleCreateAndSend()}
            sendDisabled={!draft.trim() && mentions.length === 0}
          />
        </div>
      </div>
    </div>
  );
}
