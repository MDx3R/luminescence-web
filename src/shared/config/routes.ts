import type { Route } from "next";

/** Ссылки на экраны; шаблоны путей проверяет typedRoutes. */
export const routes = {
  home: "/" as const satisfies Route,
  chat: (id: string): Route<`/chats/${string}`> => `/chats/${id}`,
  document: (id: string): Route<`/documents/${string}`> => `/documents/${id}`,
  source: (id: string): Route<`/sources/${string}`> => `/sources/${id}`,
  library: "/library" as const satisfies Route,
  agents: "/agents" as const satisfies Route,
  agent: (params: { folder?: string | null; agent?: string | null }): Route => {
    const search = new URLSearchParams();
    if (params.folder) search.set("folder", params.folder);
    if (params.agent) search.set("agent", params.agent);
    const qs = search.toString();
    // Next.js typedRoutes проверяет базовый сегмент `/agents`, а query-строка добавляется поверх.
    return (qs ? `/agents?${qs}` : "/agents") as Route;
  },
  profile: "/profile" as const satisfies Route,
};

/** Адрес экрана сущности: чата, документа или источника. */
export type ScreenHref = ReturnType<
  (typeof routes)["chat" | "document" | "source"]
>;

const SCREEN_BY_SEGMENT = {
  chats: "chat",
  documents: "document",
  sources: "source",
} as const;

export type ScreenRef = {
  screen: (typeof SCREEN_BY_SEGMENT)[keyof typeof SCREEN_BY_SEGMENT];
  id: string;
};

function isScreenSegment(
  segment: string
): segment is keyof typeof SCREEN_BY_SEGMENT {
  return Object.hasOwn(SCREEN_BY_SEGMENT, segment);
}

/** Какая сущность открыта по адресу: «/chats/abc» → чат abc. */
export function parseScreen(pathname: string): ScreenRef | null {
  const [, segment, id, ...rest] = pathname.split("/");
  if (!segment || !id || rest.length > 0 || !isScreenSegment(segment)) {
    return null;
  }
  return { screen: SCREEN_BY_SEGMENT[segment], id: decodeURIComponent(id) };
}

export function isHomePath(pathname: string): boolean {
  return pathname === routes.home;
}

export function isLibraryPath(pathname: string): boolean {
  return pathname === routes.library;
}

export function isAgentsPath(pathname: string): boolean {
  return pathname === routes.agents;
}
