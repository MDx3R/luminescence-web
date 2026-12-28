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
  type HomeRecentStatus,
} from "@/entities/home/model/types";
import { isApiEnabled } from "@/shared/api/config";
import { apiRequest } from "@/shared/api/http-client";
import { respond } from "@/shared/api/respond";
import { routes } from "@/shared/config/routes";
import { formatActivityTime } from "@/shared/lib/activity-time";
import { getNow } from "@/shared/lib/clock";

interface ApiHomeRecentDto {
  item_id?: string;
  id?: string;
  chat_id?: string;
  document_id?: string;
  kind?: "chat" | "document" | string;
  title?: string;
  name?: string;
  folder_id?: string | null;
  folder_name?: string | null;
  when?: string | null;
  updated_at?: string | null;
  status?: string | null;
  status_tip?: string | null;
}

interface ApiHomeFolderDto {
  id?: string;
  folder_id?: string;
  name: string;
  tone?: string | null;
}

interface ApiHomeAgentDto {
  id?: string;
  agent_id?: string;
  name: string;
  letter?: string | null;
  hue?: string | null;
  tone?: string | null;
  icon?: { glyph?: string | null; hue?: string | null } | null;
}

/** Ответ `GET /api/v1/home/feed`. */
interface ApiHomeFeedDto {
  recent: ApiHomeRecentDto[];
  folders: ApiHomeFolderDto[];
  agents: ApiHomeAgentDto[];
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

const FOLDER_PALETTE_BY_TONE: Readonly<
  Record<HomeFolderTone, { tone: HomeFolderTone; hue: string; tint: string }>
> = {
  accent: DEFAULT_FOLDER_PALETTE,
  teal: { tone: "teal", hue: "var(--teal)", tint: "var(--teal-tint)" },
  csv: { tone: "csv", hue: "var(--csv)", tint: "var(--csv-tint)" },
  amber: { tone: "amber", hue: "var(--amber)", tint: "var(--amber-tint)" },
  danger: { tone: "danger", hue: "var(--danger)", tint: "var(--danger-tint)" },
  rose: { tone: "rose", hue: "var(--rose)", tint: "var(--rose-tint)" },
  tag: { tone: "tag", hue: "var(--tag)", tint: "var(--tag-tint)" },
  slate: { tone: "slate", hue: "var(--slate)", tint: "var(--slate-tint)" },
};

const FOLDER_PALETTE_LIST = Object.values(FOLDER_PALETTE_BY_TONE);

const AGENT_TONES: readonly HomeAgentTone[] = [
  "folder",
  "accent",
  "teal",
  "amber",
];

function resolveFolderPalette(
  tone: string | null | undefined,
  index: number
): { tone: HomeFolderTone; hue: string; tint: string } {
  if (tone && tone in FOLDER_PALETTE_BY_TONE) {
    // Ключ проверен оператором `in` по словарю FOLDER_PALETTE_BY_TONE.
    return FOLDER_PALETTE_BY_TONE[tone as HomeFolderTone];
  }
  return (
    FOLDER_PALETTE_LIST[index % FOLDER_PALETTE_LIST.length] ??
    DEFAULT_FOLDER_PALETTE
  );
}

function resolveAgentTone(
  tone: string | null | undefined,
  index: number
): HomeAgentTone {
  if (
    tone === "folder" ||
    tone === "accent" ||
    tone === "teal" ||
    tone === "amber"
  ) {
    return tone;
  }
  return AGENT_TONES[index % AGENT_TONES.length] ?? "folder";
}

function resolveRecentStatus(
  status: string | null | undefined
): HomeRecentStatus | null {
  if (status === "working" || status === "running") return "working";
  if (status === "new" || status === "unread") return "new";
  return null;
}

async function fetchHomeFeed(): Promise<HomeFeed> {
  if (!isApiEnabled()) {
    return respond(buildMockHomeFeed());
  }

  const dto = await apiRequest<ApiHomeFeedDto>("/api/v1/home/feed");
  const nowIso = getNow();

  const folders: HomeFolderChoice[] = [
    HOME_FOLDER_NONE,
    ...(dto.folders ?? []).map((folder, index) => {
      const id = folder.folder_id ?? folder.id ?? `folder-${index + 1}`;
      const palette = resolveFolderPalette(folder.tone, index);
      return {
        id,
        name: folder.name,
        tone: palette.tone,
        hue: palette.hue,
        tint: palette.tint,
      };
    }),
  ];

  const mappedAgents: HomeAgentChoice[] = (dto.agents ?? []).map(
    (agent, index) => {
      const id = agent.agent_id ?? agent.id ?? `agent-${index + 1}`;
      return {
        id,
        name: agent.name,
        letter:
          agent.letter?.trim() ||
          agent.name.trim().slice(0, 1).toUpperCase() ||
          "А",
        tone: resolveAgentTone(
          agent.hue ?? agent.tone ?? agent.icon?.hue,
          index
        ),
      };
    }
  );

  const agents: HomeAgentChoice[] =
    mappedAgents.length > 0 ? mappedAgents : [...HOME_AGENTS];

  const recent: HomeRecentItem[] = (dto.recent ?? [])
    .slice(0, RECENT_LIMIT)
    .map((item, index) => {
      const kind = item.kind === "document" ? "document" : "chat";
      const id =
        item.item_id ??
        (kind === "document"
          ? (item.document_id ?? item.id)
          : (item.chat_id ?? item.id)) ??
        `recent-${index + 1}`;
      const when =
        item.when?.trim() ||
        (item.updated_at
          ? formatActivityTime(item.updated_at, nowIso)
          : null) ||
        "сейчас";
      return {
        id,
        kind,
        title: item.title ?? item.name ?? "Без названия",
        folderId: item.folder_id ?? HOME_FOLDER_NONE.id,
        folderName: item.folder_name?.trim() || NO_FOLDER_NAME,
        when,
        href: kind === "document" ? routes.document(id) : routes.chat(id),
        status: resolveRecentStatus(item.status),
        statusTip: item.status_tip ?? null,
      };
    });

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
