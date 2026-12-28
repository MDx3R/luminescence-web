import { queryOptions } from "@tanstack/react-query";

import { buildMockHomeFeed, HOME_AGENTS } from "@/entities/home/api/mocks/home";
import { HOME_FOLDER_NONE } from "@/entities/home/model/frame";
import {
  NO_FOLDER_NAME,
  RECENT_LIMIT,
  type HomeAgentChoice,
  type HomeAgentTone,
  type HomeFeed,
  type HomeFolderChoice,
  type HomeFolderTone,
  type HomeRecentItem,
} from "@/entities/home/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { hasSessionToken } from "@/shared/api/token-storage";
import { routes } from "@/shared/config/routes";
import { formatActivityTime } from "@/shared/lib/activity-time";
import { getNow } from "@/shared/lib/clock";

interface LuminaryFolderSummaryDto {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

interface LuminaryChatSummaryDto {
  id: string;
  name: string;
  created_at: string;
}

interface LuminaryAssistantSummaryDto {
  id: string;
  name: string;
  description: string;
  type: string;
  tags: string[];
}

const DEFAULT_FOLDER_PALETTE: {
  tone: HomeFolderTone;
  hue: string;
  tint: string;
} = {
  tone: "accent",
  hue: "var(--accent)",
  tint: "var(--accent-tint)",
};

const FOLDER_PALETTE: readonly {
  tone: HomeFolderTone;
  hue: string;
  tint: string;
}[] = [
  DEFAULT_FOLDER_PALETTE,
  { tone: "teal", hue: "var(--teal)", tint: "var(--teal-tint)" },
  { tone: "amber", hue: "var(--amber)", tint: "var(--amber-tint)" },
  { tone: "rose", hue: "var(--rose)", tint: "var(--rose-tint)" },
  { tone: "tag", hue: "var(--tag)", tint: "var(--tag-tint)" },
];

const AGENT_TONES: readonly HomeAgentTone[] = [
  "folder",
  "accent",
  "teal",
  "amber",
];

async function fetchHomeFeed(): Promise<HomeFeed> {
  if (!isApiEnabled()) {
    return respond(buildMockHomeFeed());
  }
  if (!hasSessionToken()) {
    return {
      waits: [],
      recent: [],
      folders: [HOME_FOLDER_NONE],
      agents: [...HOME_AGENTS],
      news: { text: "", releaseNotice: "" },
    };
  }

  const [foldersDto, chatsDto, assistantsDto] = await Promise.all([
    apiRequest<LuminaryFolderSummaryDto[]>("/api/v1/folders/"),
    apiRequest<LuminaryChatSummaryDto[]>("/api/v1/chats/"),
    apiRequest<LuminaryAssistantSummaryDto[]>("/api/v1/assistants/"),
  ]);

  const folders: HomeFolderChoice[] = [
    HOME_FOLDER_NONE,
    ...foldersDto.map((folder, index) => {
      const palette =
        FOLDER_PALETTE[index % FOLDER_PALETTE.length] ?? DEFAULT_FOLDER_PALETTE;
      return {
        id: folder.id,
        name: folder.name,
        tone: palette.tone,
        hue: palette.hue,
        tint: palette.tint,
      };
    }),
  ];

  const agents: HomeAgentChoice[] =
    assistantsDto.length > 0
      ? assistantsDto.map((assistant, index) => ({
          id: assistant.id,
          name: assistant.name,
          letter: assistant.name.trim().slice(0, 1).toUpperCase() || "А",
          tone: AGENT_TONES[index % AGENT_TONES.length] ?? "folder",
        }))
      : [...HOME_AGENTS];

  const nowIso = getNow();
  const recent: HomeRecentItem[] = [...chatsDto]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, RECENT_LIMIT)
    .map((chat) => ({
      id: chat.id,
      kind: "chat",
      title: chat.name,
      folderId: HOME_FOLDER_NONE.id,
      folderName: NO_FOLDER_NAME,
      when: formatActivityTime(chat.created_at, nowIso) ?? "сейчас",
      href: routes.chat(chat.id),
      status: null,
      statusTip: null,
    }));

  return {
    waits: [],
    recent,
    folders,
    agents,
    news: { text: "", releaseNotice: "" },
  };
}

export const homeQueries = {
  all: () => ["home"] as const,
  feed: () =>
    queryOptions({
      queryKey: [...homeQueries.all(), "feed"],
      queryFn: fetchHomeFeed,
    }),
};
