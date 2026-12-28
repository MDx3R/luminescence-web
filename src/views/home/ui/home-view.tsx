"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { accountQueries, PROFILE_ACCOUNT } from "@/entities/account";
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
} from "@/entities/chat";
import {
  addChatToFolder,
  createFolderChatRemote,
  folderKeys,
  type FolderTree,
} from "@/entities/folder";
import {
  canSend,
  createdChatNotice,
  HOME_AGENTS,
  HOME_FOLDER_CHOICES,
  HOME_FOLDER_NONE,
  homeFrameGreeting,
  homeQueries,
  RECENT_LIMIT,
  type HomeAgentChoice,
  type HomeFeed,
  type HomeFolderChoice,
} from "@/entities/home";
import { sourcesQueryOptions } from "@/entities/source";
import { Composer } from "@/features/send-message";
import { isApiEnabled, isUuid } from "@/shared/api/config";
import { routes } from "@/shared/config/routes";
import { getNow } from "@/shared/lib/clock";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Icon } from "@/shared/ui/icon";
import { ListRow } from "@/shared/ui/list-row";
import { MenuSurface } from "@/shared/ui/menu";
import { StatusIndicator } from "@/shared/ui/status-indicator";
import { Tile } from "@/shared/ui/tile";

type HomePickerKind = "none" | "attach" | "folder" | "agent" | "hash";

const MOCK_ATTACHABLE_FILES = [
  "Черновик_главы.pdf",
  "Данные_эксперимента.csv",
  "Методика_оценки.docx",
] as const;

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

/** Главная страница (MvpHome.dc.html): приветствие, композер и 4 «Недавних». */
export function HomeView({ className }: HomeViewProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: feed } = useQuery(homeQueries.feed());
  const { data: account } = useQuery(accountQueries.profile());
  const { data: allSources = [] } = useQuery(sourcesQueryOptions());

  const showToast = useToastStore((state) => state.showToast);

  const [draft, setDraft] = useState("");
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>(
    HOME_FOLDER_NONE.id
  );
  const [allLibrary, setAllLibrary] = useState(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>(
    HOME_AGENTS[0]?.id ?? "universal"
  );
  const [activePicker, setActivePicker] = useState<HomePickerKind>("none");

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

  const recent = (feed?.recent ?? []).slice(0, RECENT_LIMIT);

  const handleAttachNextFile = () => {
    const nextFile =
      MOCK_ATTACHABLE_FILES.find((file) => !attachedFiles.includes(file)) ??
      MOCK_ATTACHABLE_FILES[0];
    if (!attachedFiles.includes(nextFile)) {
      setAttachedFiles((prev) => [...prev, nextFile]);
    }
    setActivePicker("none");
    showToast(`Файл прикреплён: ${nextFile}`);
  };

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

    const createdAt = getNow();
    const folderId =
      activeFolder.id === HOME_FOLDER_NONE.id ? null : activeFolder.id;
    const chatTitle = deriveChatTitle(prompt);

    const hydrateAndNavigate = (newChatId: string) => {
      const newThread: ChatThread = {
        id: newChatId,
        title: chatTitle,
        folderId,
        agentId: activeAgent.id,
        modelOverride: null,
        status: "working",
        updatedAt: createdAt,
        temporaryPermissions: [],
        messages: [
          {
            id: `${newChatId}-user-1`,
            role: "user",
            createdAt,
            text: prompt,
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
      queryClient.setQueryData<HomeFeed>(
        homeQueries.feed().queryKey,
        (current) =>
          current
            ? {
                ...current,
                recent: [
                  {
                    id: newChatId,
                    kind: "chat",
                    title: newThread.title,
                    folderId: activeFolder.id,
                    folderName: activeFolder.name,
                    when: "сейчас",
                    href: routes.chat(newChatId),
                    status: "working",
                    statusTip: "Отвечает",
                  },
                  ...current.recent.filter((item) => item.id !== newChatId),
                ],
              }
            : current
      );

      const notice = createdChatNotice(prompt, activeFolder.name);
      if (notice) {
        showToast(notice);
      }

      router.push(routes.chat(newChatId));
    };

    setDraft("");
    setActivePicker("none");

    if (isApiEnabled()) {
      const remoteAgentId = isUuid(activeAgent.id) ? activeAgent.id : null;
      const createPromise =
        folderId && isUuid(folderId)
          ? createFolderChatRemote(folderId, {
              title: chatTitle,
              agent_id: remoteAgentId,
              all_library: allLibrary,
            })
          : createChatRemote({
              title: chatTitle,
              agent_id: remoteAgentId,
              all_library: allLibrary,
            });

      void createPromise
        .then(async ({ chat_id: serverChatId }) => {
          hydrateAndNavigate(serverChatId);
          await sendAndStreamReplyIntoCache({
            queryClient,
            chatId: serverChatId,
            content: prompt,
            agentId: activeAgent.id,
            agentName: activeAgent.name,
            agentInitial: activeAgent.letter,
            agentTone: activeAgent.tone,
          });
        })
        .catch((error: unknown) => {
          showToast(
            error instanceof Error ? error.message : "Не удалось создать чат"
          );
        });
      return;
    }

    const newChatId = nextHomeChatId();
    const replyId = `${newChatId}-assistant-1`;
    hydrateAndNavigate(newChatId);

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
  };

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col bg-bg", className)}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div
          data-slot="home-col"
          className={cn(
            "mx-auto box-border flex w-[var(--column-w)] max-w-full flex-col gap-[var(--space-5)] pb-[var(--space-12)] max-md:px-[var(--space-4)] max-md:pt-[var(--space-8)] max-md:pb-[var(--space-8)]",
            attachedFiles.length > 0
              ? "pt-[max(var(--space-4),calc(50vh-var(--space-14)*3-var(--space-12)))]"
              : "pt-[max(var(--space-12),calc(50vh-var(--space-14)*3))]"
          )}
        >
          <div className="flex flex-col gap-[var(--space-5)]">
            <div className="relative flex flex-col items-center">
              <h1 className="m-0 text-center text-hero-title text-ink">
                {greetingText}
              </h1>
            </div>

            <div className="relative flex flex-col gap-[var(--space-3)]">
              <div className="relative">
                {activePicker === "attach" ||
                activePicker === "folder" ||
                activePicker === "agent" ? (
                  <div
                    aria-hidden="true"
                    onClick={() => setActivePicker("none")}
                    className="fixed inset-0 z-30"
                  />
                ) : null}

                {activePicker === "attach" ? (
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-40">
                    <MenuSurface
                      variant="wide"
                      role="menu"
                      aria-label="Прикрепить к сообщению"
                      items={[
                        {
                          id: "upload",
                          icon: "paperclip",
                          label: "Прикрепить файлы",
                          desc: "Загрузить с компьютера",
                          kbd: "Ctrl + U",
                          onClick: handleAttachNextFile,
                        },
                        {
                          id: "sources",
                          icon: "sources",
                          label: "Выбрать источники",
                          desc: "Файлы, документы и вся библиотека через #",
                          kbd: "#",
                          onClick: () => setActivePicker("hash"),
                        },
                        {
                          id: "all-lib",
                          icon: "sources",
                          label: allLibrary
                            ? "Вся библиотека · включена"
                            : "Вся библиотека",
                          desc: "Искать по всем источникам в этом чате",
                          onClick: () => {
                            setAllLibrary((prev) => !prev);
                            setActivePicker("none");
                          },
                        },
                      ]}
                    />
                  </div>
                ) : null}

                {activePicker === "folder" ? (
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-0 z-40">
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
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] right-0 z-40">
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
                  <div className="ds-pop-in absolute top-[calc(100%+var(--space-1))] left-[var(--space-3)] z-40">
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
                        ...allSources.slice(0, 3).map((src) => ({
                          id: `src-${src.id}`,
                          icon: "document" as const,
                          label: src.name,
                          sub: src.meta,
                          onClick: () => {
                            setDraft((prev) =>
                              /(^|\s)#$/.test(prev)
                                ? prev.replace(/(^|\s)#$/, `$1#${src.name} `)
                                : `${prev ? `${prev} ` : ""}#${src.name} `
                            );
                            setActivePicker("none");
                          },
                        })),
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
                  attachments={attachedFiles.map((fileName) => ({
                    id: fileName,
                    name: fileName,
                    onRemove: () =>
                      setAttachedFiles((prev) =>
                        prev.filter((item) => item !== fileName)
                      ),
                  }))}
                  onAttach={() =>
                    setActivePicker((prev) =>
                      prev === "attach" ? "none" : "attach"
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
                  onSend={() => handleSend()}
                  sendLabel="Отправить"
                  sendDisabled={!canSend(draft)}
                />
              </div>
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
                  <span className="flex-none text-[length:var(--text-xs)] text-subtle max-sm:max-w-[40%] max-sm:truncate">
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
