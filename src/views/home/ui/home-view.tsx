"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { accountQueries, PROFILE_ACCOUNT } from "@/entities/account";
import {
  agentHueToTileTone,
  myAgentsQueryOptions,
  type AgentRecord,
} from "@/entities/agent";
import {
  appendAssistantMessage,
  chatKeys,
  generateMockReply,
  toChatSummary,
  upsertChatSummary,
  type ChatSummary,
  type ChatThread,
  type MessageMention,
} from "@/entities/chat";
import {
  FolderPicker,
  folderTreeQueryOptions,
  type FolderTone,
} from "@/entities/folder";
import {
  canSend,
  createdChatNotice,
  hideWait,
  HOME_AGENTS,
  HOME_FOLDER_CHOICES,
  HOME_FOLDER_NONE,
  HOME_NEWS,
  HOME_RELEASE_NOTICE,
  homeFrameGreeting,
  homeQueries,
  RECENT_LIMIT,
  useHomeNewsStore,
  visibleHomeWaits,
} from "@/entities/home";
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
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile, type TileTone } from "@/shared/ui/tile";

type HomePickerKind = "none" | "folder" | "agent" | "model" | "source";

interface FolderOption {
  id: string;
  name: string;
  tone: FolderTone;
  loose: boolean;
}

interface AgentOption {
  id: string;
  name: string;
  initial: string;
  tone: TileTone;
  description: string;
}

let homeChatSeq = 0;

function nextHomeChatId(): string {
  homeChatSeq += 1;
  return `chat-home-${homeChatSeq}`;
}

function agentInitialFromRecord(agent: AgentRecord): string {
  if (agent.icon.kind === "letter") return agent.icon.letter;
  return agent.name.slice(0, 1).toUpperCase();
}

function agentToneFromRecord(agent: AgentRecord): TileTone {
  if (agent.icon.kind === "photo") return "folder";
  return agentHueToTileTone(agent.icon.hue);
}

function deriveChatTitle(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (clean.length <= 56) return clean;
  return `${clean.slice(0, 53).trimEnd()}…`;
}

export interface HomeViewProps {
  className?: string;
}

/** Главная страница (Home.dc.html@97e716f): приветствие, пилюля новости, композер, «Ждёт вас» и 4 «Недавних». */
export function HomeView({ className }: HomeViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: feed } = useQuery(homeQueries.feed());
  const { data: account } = useQuery(accountQueries.profile());
  const { data: folderTree } = useQuery(folderTreeQueryOptions());
  const { data: myAgents = [] } = useQuery(myAgentsQueryOptions());
  const { data: catalog = [] } = useQuery(modelCatalogQueryOptions());
  const { data: sources = [] } = useQuery(sourcesQueryOptions());

  const newsDismissed = useHomeNewsStore((state) => state.dismissed);
  const dismissNews = useHomeNewsStore((state) => state.dismiss);
  const showToast = useToastStore((state) => state.showToast);

  const [draft, setDraft] = useState("");
  const [mentions, setMentions] = useState<MessageMention[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    HOME_FOLDER_NONE.id
  );
  const [allLibrary, setAllLibrary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [modelOverride, setModelOverride] = useState<string | null>(null);
  const [activePicker, setActivePicker] = useState<HomePickerKind>("none");
  const [folderQuery, setFolderQuery] = useState("");
  const [agentQuery, setAgentQuery] = useState("");
  const [sourceQuery, setSourceQuery] = useState("");
  const [recording, setRecording] = useState<{
    active: boolean;
    elapsedSeconds: number;
  }>({ active: false, elapsedSeconds: 0 });
  const [hiddenWaitIds, setHiddenWaitIds] = useState<string[]>([]);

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

  const folderOptions: FolderOption[] =
    folderTree && folderTree.folders.length > 0
      ? [
          {
            id: HOME_FOLDER_NONE.id,
            name: HOME_FOLDER_NONE.name,
            tone: "slate",
            loose: true,
          },
          ...folderTree.folders.map((folder) => ({
            id: folder.id,
            name: folder.name,
            tone: folder.tone ?? "folder",
            loose: false,
          })),
        ]
      : (feed?.folders ?? HOME_FOLDER_CHOICES).map((choice) => ({
          id: choice.id,
          name: choice.name,
          tone:
            choice.tone === "csv" ||
            choice.tone === "danger" ||
            choice.tone === "tag"
              ? "folder"
              : choice.tone,
          loose: choice.id === HOME_FOLDER_NONE.id,
        }));

  const activeFolder = folderOptions.find(
    (item) => item.id === selectedFolderId
  ) ??
    folderOptions[0] ?? {
      id: HOME_FOLDER_NONE.id,
      name: HOME_FOLDER_NONE.name,
      tone: "slate" as FolderTone,
      loose: true,
    };

  const agentOptions: AgentOption[] =
    myAgents.length > 0
      ? myAgents.map((agent) => ({
          id: agent.id,
          name: agent.name,
          initial: agentInitialFromRecord(agent),
          tone: agentToneFromRecord(agent),
          description: agent.description,
        }))
      : (feed?.agents ?? HOME_AGENTS).map((agent) => ({
          id: agent.id,
          name: agent.name,
          initial: agent.letter,
          tone: agent.tone,
          description: "Агент-оркестратор",
        }));

  const activeAgent = agentOptions.find(
    (item) => item.id === selectedAgentId
  ) ??
    agentOptions[0] ?? {
      id: "universal",
      name: "Универсальный",
      initial: "У",
      tone: "folder" as TileTone,
      description: "Агент-оркестратор",
    };

  const overrideModelEntry =
    modelOverride && modelOverride !== AUTO_MODEL_ID
      ? catalog.find((entry) => entry.id === modelOverride)
      : undefined;
  const modelLabel = overrideModelEntry?.name ?? "Sonnet 5.5";

  const filteredFolders = folderOptions.filter((item) =>
    item.name.toLowerCase().includes(folderQuery.trim().toLowerCase())
  );
  const filteredAgents = agentOptions.filter((item) =>
    item.name.toLowerCase().includes(agentQuery.trim().toLowerCase())
  );
  const filteredSources = sources.filter((item) =>
    item.name.toLowerCase().includes(sourceQuery.trim().toLowerCase())
  );

  const accountName = account?.name ?? PROFILE_ACCOUNT.name;
  const greetingText = homeFrameGreeting(accountName);
  const newsText = feed?.news.text ?? HOME_NEWS;
  const releaseNotice = feed?.news.releaseNotice ?? HOME_RELEASE_NOTICE;

  const waits = visibleHomeWaits(feed?.waits ?? [], hiddenWaitIds);
  const recent = (feed?.recent ?? []).slice(0, RECENT_LIMIT);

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

  const handleDraftChange = (nextValue: string) => {
    if (/#Вся библиотека\s$/i.test(nextValue)) {
      setDraft(nextValue.replace(/#Вся библиотека\s$/i, ""));
      setAllLibrary(true);
      setActivePicker("none");
      return;
    }
    setDraft(nextValue);
    if (!allLibrary && /(^|\s)#$/.test(nextValue)) {
      setActivePicker("source");
    }
  };

  const handleSend = (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? draft).trim();
    if (!canSend(prompt) && mentions.length === 0) return;

    const newChatId = nextHomeChatId();
    const createdAt = getNow();
    const folderId = activeFolder.loose ? null : activeFolder.id;
    const userMessageId = `${newChatId}-user-1`;
    const replyId = `${newChatId}-assistant-1`;

    const newThread: ChatThread = {
      id: newChatId,
      title: deriveChatTitle(prompt || "Новый чат"),
      folderId,
      agentId: activeAgent.id,
      modelOverride,
      status: "working",
      updatedAt: createdAt,
      temporaryPermissions: [],
      messages: [
        {
          id: userMessageId,
          role: "user",
          createdAt,
          text: prompt,
          segments:
            mentions.length > 0
              ? [
                  ...mentions.map((mention) => ({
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
    queryClient.setQueryData<ChatThread>(chatKeys.detail(newChatId), newThread);
    queryClient.setQueryData<ChatSummary[]>(chatKeys.lists(), (list) =>
      upsertChatSummary(list ?? [], summary)
    );
    if (folderId) {
      queryClient.setQueryData<ChatSummary[]>(
        chatKeys.byFolder(folderId),
        (list) => upsertChatSummary(list ?? [], summary)
      );
    }

    const notice = createdChatNotice(prompt || "Новый чат", activeFolder.name);
    if (notice) {
      showToast(notice);
    }

    setDraft("");
    setMentions([]);
    setActivePicker("none");

    void generateMockReply({
      replyId,
      prompt,
      mentions,
      modelLabel,
      agentName: activeAgent.name,
      agentInitial: activeAgent.initial,
      agentTone: activeAgent.tone,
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

    router.push(routes.chat(newChatId));
  };

  return (
    <main
      aria-label="Главная"
      className={cn("flex min-h-0 flex-1 flex-col bg-bg", className)}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-[var(--space-6)]">
        <div className="mx-auto flex w-full max-w-[var(--column-w)] flex-col gap-[var(--space-5)] pt-[calc(var(--space-14)*3+var(--space-6))] pb-[var(--space-12)]">
          <div className="flex flex-col gap-[var(--space-5)]">
            <div className="relative flex flex-col items-center pt-[calc(var(--seg-h)+var(--space-4))]">
              {!newsDismissed ? (
                <span className="absolute top-0 inline-flex h-[var(--seg-h)] items-center gap-[var(--space-1-5)] rounded-pill bg-fill pr-[var(--space-1)] pl-[var(--space-2-5)] text-[length:var(--text-xs)] text-muted">
                  <button
                    type="button"
                    onClick={() => showToast(releaseNotice)}
                    className="inline-flex cursor-pointer items-center gap-[var(--space-1-5)] border-0 bg-transparent p-0 font-sans text-inherit focus-visible:rounded-sm focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                  >
                    <Icon name="quick-actions" size="md" aria-hidden />
                    <span>{newsText}</span>
                  </button>
                  <IconButton
                    size="sm"
                    label="Скрыть"
                    tooltip="Скрыть"
                    tooltipSide="bottom"
                    onClick={dismissNews}
                  >
                    <Icon name="close" size="sm" aria-hidden />
                  </IconButton>
                </span>
              ) : null}

              <h1 className="m-0 text-center text-[length:var(--text-2xl)] leading-[var(--leading-tight)] font-semibold tracking-[-0.015em] text-ink">
                {greetingText}
              </h1>
            </div>

            <div className="relative flex flex-col gap-[var(--space-3)]">
              <div className="relative">
                {activePicker === "folder" ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] left-0 z-40">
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
                  <div className="absolute top-[calc(100%+var(--space-1))] right-0 z-40">
                    <AgentPicker
                      ariaLabel="Выбор агента"
                      query={agentQuery}
                      onQueryChange={setAgentQuery}
                      searchPlaceholder="Найти агента"
                      groups={[
                        {
                          title: "Агенты",
                          items: filteredAgents.map((agent) => ({
                            id: agent.id,
                            initial: agent.initial,
                            tone: agent.tone,
                            name: agent.name,
                            sub: agent.description,
                            selected: agent.id === activeAgent.id,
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

                {activePicker === "model" ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] left-0 z-40">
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

                {activePicker === "source" ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] left-0 z-40">
                    <SourcePicker
                      variant="mention"
                      ariaLabel="Добавить контекст"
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
                              setDraft((prev) =>
                                prev.replace(/(^|\s)#$/, "$1")
                              );
                              setMentions((prev) => [
                                ...prev,
                                {
                                  kind: "source",
                                  sourceId: src.id,
                                  label: `#${src.name}`,
                                },
                              ]);
                              setSourceQuery("");
                              setActivePicker("none");
                            },
                          })),
                        },
                      ]}
                      footerNote={
                        !allLibrary ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDraft((prev) =>
                                prev.replace(/(^|\s)#$/, "$1")
                              );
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

                <Composer
                  rows={2}
                  autoFocus
                  value={draft}
                  onChange={handleDraftChange}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && activePicker !== "none") {
                      event.preventDefault();
                      setActivePicker("none");
                      return;
                    }
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      handleSend();
                    }
                  }}
                  mirrorSegments={mirrorSegments}
                  inputAriaLabel="Сообщение агенту"
                  placeholder="С чего начнём? # — документ или источник"
                  recording={
                    recording.active
                      ? {
                          duration: formatRecordingDuration(
                            recording.elapsedSeconds
                          ),
                          onCancel: () =>
                            setRecording({ active: false, elapsedSeconds: 0 }),
                          onDone: () => {
                            setRecording({ active: false, elapsedSeconds: 0 });
                            setDraft((prev) =>
                              prev
                                ? `${prev} Собери план обзора литературы`
                                : "Собери план обзора литературы"
                            );
                          },
                          onSend: () => {
                            setRecording({ active: false, elapsedSeconds: 0 });
                            handleSend("Собери план обзора литературы");
                          },
                        }
                      : undefined
                  }
                  onAttach={() =>
                    setActivePicker((prev) =>
                      prev === "source" ? "none" : "source"
                    )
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
                    initial: activeAgent.initial,
                    tone: activeAgent.tone,
                    name: activeAgent.name,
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
                  onSend={() => handleSend()}
                  sendLabel="Отправить"
                  sendDisabled={!canSend(draft) && mentions.length === 0}
                />
              </div>

              {waits.length > 0 ? (
                <div
                  aria-label="Ждёт вас"
                  className="-mx-[var(--space-2)] flex flex-col gap-[var(--space-0-5)]"
                >
                  {waits.map((item) => (
                    <div
                      key={item.id}
                      className="group box-border flex min-h-[var(--row-h)] w-full items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row text-subtle hover:bg-hover"
                    >
                      <Link
                        href={item.href}
                        className="flex min-w-0 flex-1 items-center gap-[var(--space-2)] text-inherit no-underline focus-visible:rounded-xs focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                      >
                        <Icon
                          name="chat"
                          size="md"
                          className="shrink-0"
                          aria-hidden
                        />
                        <span className="min-w-0 flex-[0_1_auto] truncate text-ink">
                          {item.title}
                        </span>
                        <span className="min-w-0 flex-[0_1_auto] truncate text-subtle">
                          {item.what}
                        </span>
                      </Link>
                      <span className="ml-auto inline-flex shrink-0 items-center gap-[var(--space-1)]">
                        <IconButton
                          size="sm"
                          label={`Скрыть «${item.title}»`}
                          tooltip="Скрыть"
                          tooltipSide="top"
                          onClick={() =>
                            setHiddenWaitIds((prev) => hideWait(prev, item.id))
                          }
                          className="hidden group-focus-within:inline-flex group-hover:inline-flex"
                        >
                          <Icon name="close" size="sm" aria-hidden />
                        </IconButton>
                        <StatusIndicator
                          status={item.tone}
                          label={item.tone === "error" ? "Ошибка" : "Ждёт вас"}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <section
            aria-label="Недавнее"
            className="flex flex-col gap-[var(--space-1-5)]"
          >
            <h2 className="m-0 text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-subtle">
              Недавнее
            </h2>
            <div className="-mx-[var(--space-2)] flex flex-col gap-[var(--space-0-5)]">
              {recent.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="box-border flex min-h-[var(--row-h)] w-full items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-left text-ui-row text-subtle no-underline hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                >
                  <Icon
                    name={item.kind === "document" ? "document" : "chat"}
                    size="md"
                    className="shrink-0"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-[0_1_auto] truncate text-ink">
                    {item.title}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[length:var(--text-xs)] text-faint">
                    {`${item.folderName} · ${item.when}`}
                  </span>
                  {item.status === "working" ? (
                    <StatusIndicator
                      status="working"
                      wrapped
                      label={item.statusTip ?? "Работает"}
                    />
                  ) : item.status === "new" ? (
                    <StatusIndicator
                      status="new"
                      label={item.statusTip ?? "Новое"}
                    />
                  ) : null}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
