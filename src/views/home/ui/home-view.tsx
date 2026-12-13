"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { accountQueries, PROFILE_ACCOUNT } from "@/entities/account";
import {
  appendAssistantMessage,
  chatKeys,
  generateMockReply,
  toChatSummary,
  upsertChatSummary,
  type ChatSummary,
  type ChatThread,
} from "@/entities/chat";
import {
  canSend,
  createdChatNotice,
  HOME_AGENTS,
  HOME_FOLDER_CHOICES,
  HOME_FOLDER_NONE,
  HOME_NEWS,
  HOME_RELEASE_NOTICE,
  homeFrameGreeting,
  homeQueries,
  RECENT_LIMIT,
  useHomeNewsStore,
  type HomeAgentChoice,
  type HomeFolderChoice,
} from "@/entities/home";
import { Composer, formatRecordingDuration } from "@/features/send-message";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { ListRow } from "@/shared/ui/list-row";
import { MenuSurface } from "@/shared/ui/menu";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

type HomePickerKind = "none" | "folder" | "agent" | "hash";

let homeChatSeq = 0;

function nextHomeChatId(): string {
  homeChatSeq += 1;
  return `chat-home-${homeChatSeq}`;
}

function deriveChatTitle(prompt: string): string {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (clean.length <= 56) return clean;
  return `${clean.slice(0, 53).trimEnd()}…`;
}

export interface HomeViewProps {
  className?: string;
}

/** Главная страница (Home.dc.html@37f6649): приветствие, пилюля новости, композер, «Ждёт вас» и 4 «Недавних». */
export function HomeView({ className }: HomeViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: feed } = useQuery(homeQueries.feed());
  const { data: account } = useQuery(accountQueries.profile());

  const newsDismissed = useHomeNewsStore((state) => state.dismissed);
  const dismissNews = useHomeNewsStore((state) => state.dismiss);
  const showToast = useToastStore((state) => state.showToast);

  const [draft, setDraft] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    HOME_FOLDER_NONE.id
  );
  const [allLibrary, setAllLibrary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    HOME_AGENTS[0]?.id ?? "universal"
  );
  const [activePicker, setActivePicker] = useState<HomePickerKind>("none");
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

  useEffect(() => {
    if (activePicker === "none") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActivePicker("none");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePicker]);

  const folderOptions: readonly HomeFolderChoice[] =
    feed?.folders ?? HOME_FOLDER_CHOICES;
  const activeFolder: HomeFolderChoice =
    folderOptions.find((item) => item.id === selectedFolderId) ??
    HOME_FOLDER_NONE;

  const agentOptions: readonly HomeAgentChoice[] = feed?.agents ?? HOME_AGENTS;
  const activeAgent: HomeAgentChoice = agentOptions.find(
    (item) => item.id === selectedAgentId
  ) ??
    agentOptions[0] ?? {
      id: "universal",
      name: "Универсальный",
      letter: "У",
      tone: "folder",
    };

  const accountName = account?.name ?? PROFILE_ACCOUNT.name;
  const greetingText = homeFrameGreeting(accountName);
  const newsText = feed?.news.text ?? HOME_NEWS;
  const releaseNotice = feed?.news.releaseNotice ?? HOME_RELEASE_NOTICE;

  const waits = feed?.waits ?? [];
  const recent = (feed?.recent ?? []).slice(0, RECENT_LIMIT);

  const hashMenuOpen =
    activePicker === "hash" || (!allLibrary && /(^|\s)#$/.test(draft));

  const handleDraftChange = (nextValue: string) => {
    if (/#Вся библиотека\s$/i.test(nextValue)) {
      setDraft(nextValue.replace(/#Вся библиотека\s$/i, ""));
      setAllLibrary(true);
      setActivePicker("none");
      return;
    }
    setDraft(nextValue);
    if (activePicker === "hash" && !/(^|\s)#$/.test(nextValue)) {
      setActivePicker("none");
    }
  };

  const handleSend = (overridePrompt?: string) => {
    const prompt = (overridePrompt ?? draft).trim();
    if (!canSend(prompt)) return;

    const newChatId = nextHomeChatId();
    const createdAt = getNow();
    const folderId =
      activeFolder.id === HOME_FOLDER_NONE.id ? null : activeFolder.id;
    const userMessageId = `${newChatId}-user-1`;
    const replyId = `${newChatId}-assistant-1`;

    const newThread: ChatThread = {
      id: newChatId,
      title: deriveChatTitle(prompt),
      folderId,
      agentId: activeAgent.id,
      modelOverride: null,
      status: "working",
      updatedAt: createdAt,
      temporaryPermissions: [],
      messages: [
        {
          id: userMessageId,
          role: "user",
          createdAt,
          text: prompt,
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

    const notice = createdChatNotice(prompt, activeFolder.name);
    if (notice) {
      showToast(notice);
    }

    setDraft("");
    setActivePicker("none");

    void generateMockReply({
      replyId,
      prompt,
      mentions: [],
      modelLabel: "Sonnet 5.5",
      agentName: activeAgent.name,
      agentInitial: activeAgent.letter,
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
    <div className={cn("flex min-h-0 flex-1 flex-col bg-bg", className)}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div
          data-slot="home-col"
          className="mx-auto flex w-[var(--column-w)] max-w-full flex-col gap-[var(--space-5)] pt-[max(var(--space-12),calc(50vh-var(--space-14)*3))] pb-[var(--space-12)]"
        >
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

              <h1 className="m-0 text-center text-hero-title text-ink">
                {greetingText}
              </h1>
            </div>

            <div className="relative flex flex-col gap-[var(--space-3)]">
              <div className="relative">
                {activePicker === "folder" || activePicker === "agent" ? (
                  <div
                    aria-hidden="true"
                    onClick={() => setActivePicker("none")}
                    className="fixed inset-0 z-30"
                  />
                ) : null}

                {activePicker === "folder" ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] left-0 z-40">
                    <MenuSurface
                      role="listbox"
                      aria-label="Где создать чат"
                      className="w-[var(--popover-w)]"
                    >
                      {folderOptions.map((folder) => {
                        const isSelected = folder.id === activeFolder.id;
                        return (
                          <button
                            key={folder.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedFolderId(folder.id);
                              setActivePicker("none");
                            }}
                            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle outline-none hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                          >
                            <Tile size="xs" tone={folder.tone}>
                              {folder.name.slice(0, 1)}
                            </Tile>
                            <span className="min-w-0 flex-1 truncate text-ink">
                              {folder.name}
                            </span>
                            {isSelected ? (
                              <Icon
                                name="check"
                                size="sm"
                                className="shrink-0 text-accent"
                                aria-hidden
                              />
                            ) : null}
                          </button>
                        );
                      })}
                    </MenuSurface>
                  </div>
                ) : null}

                {activePicker === "agent" ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] right-0 z-40">
                    <MenuSurface
                      role="listbox"
                      aria-label="Выбор агента"
                      className="w-[var(--popover-w)]"
                    >
                      {agentOptions.map((agent) => {
                        const isSelected = agent.id === activeAgent.id;
                        return (
                          <button
                            key={agent.id}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              setSelectedAgentId(agent.id);
                              setActivePicker("none");
                            }}
                            className="box-border flex min-h-[var(--row-h)] w-full cursor-pointer items-center gap-[var(--space-2)] rounded-sm border-0 bg-transparent px-[var(--space-2)] text-left text-ui-row text-subtle outline-none hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
                          >
                            <Tile size="xs" tone={agent.tone}>
                              {agent.letter}
                            </Tile>
                            <span className="min-w-0 flex-1 truncate text-ink">
                              {agent.name}
                            </span>
                            {isSelected ? (
                              <Icon
                                name="check"
                                size="sm"
                                className="shrink-0 text-accent"
                                aria-hidden
                              />
                            ) : null}
                          </button>
                        );
                      })}
                    </MenuSurface>
                  </div>
                ) : null}

                {hashMenuOpen ? (
                  <div className="absolute top-[calc(100%+var(--space-1))] left-[var(--space-3)] z-40">
                    <MenuSurface
                      role="listbox"
                      aria-label="Добавить контекст"
                      className="w-[var(--popover-w)]"
                      items={[
                        {
                          id: "all-lib",
                          icon: "sources",
                          label: "Вся библиотека",
                          sub: "Искать по всем источникам в этом чате",
                          onClick: () => {
                            setAllLibrary(true);
                            setDraft((prev) => prev.replace(/(^|\s)#$/, "$1"));
                            setActivePicker("none");
                          },
                        },
                        {
                          id: "kb-rag",
                          icon: "database",
                          label: "Курсовая по RAG",
                          sub: "База знаний · 6 источников",
                          onClick: () => {
                            setDraft((prev) =>
                              /(^|\s)#$/.test(prev)
                                ? prev.replace(
                                    /(^|\s)#$/,
                                    "$1#Курсовая по RAG "
                                  )
                                : `${prev ? `${prev} ` : ""}#Курсовая по RAG `
                            );
                            setActivePicker("none");
                          },
                        },
                      ]}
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
                      prev === "hash" ? "none" : "hash"
                    )
                  }
                  folderChip={{
                    label: activeFolder.name,
                    initial: activeFolder.name.slice(0, 1),
                    tone: activeFolder.tone,
                    expanded: activePicker === "folder",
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
                  agentChip={{
                    initial: activeAgent.letter,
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
                  sendDisabled={!canSend(draft)}
                />
              </div>

              {waits.length > 0 ? (
                <div
                  aria-label="Ждёт вас"
                  className="-mx-[var(--space-2)] flex flex-col gap-[var(--space-0-5)]"
                >
                  {waits.map((item) => (
                    <ListRow
                      key={item.id}
                      onClick={() => router.push(item.href)}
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
                      <StatusIndicator
                        status={item.tone}
                        label={item.tone === "error" ? "Ошибка" : "Ждёт вас"}
                      />
                    </ListRow>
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
                <ListRow key={item.id} onClick={() => router.push(item.href)}>
                  <Icon
                    name={item.kind === "document" ? "document" : "chat"}
                    size="md"
                    className="shrink-0"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-[0_1_auto] truncate text-ink">
                    {item.title}
                  </span>
                  <span className="flex-none text-[length:var(--text-xs)] text-subtle">
                    {`${item.folderName} · ${item.when}`}
                  </span>
                  {item.status === "working" ? (
                    <StatusIndicator
                      status="working"
                      label={item.statusTip ?? "Работает"}
                    />
                  ) : item.status === "new" ? (
                    <StatusIndicator
                      status="new"
                      label={item.statusTip ?? "Новое"}
                    />
                  ) : null}
                </ListRow>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
