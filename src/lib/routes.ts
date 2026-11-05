import type { Route } from "next";

/** Ссылки на экраны; шаблоны путей проверяет typedRoutes. */
export const routes = {
  home: "/" as const satisfies Route,
  graph: (id: string): Route<`/graphs/${string}`> => `/graphs/${id}`,
  chat: (id: string): Route<`/chats/${string}`> => `/chats/${id}`,
  document: (id: string): Route<`/documents/${string}`> => `/documents/${id}`,
  source: (id: string): Route<`/sources/${string}`> => `/sources/${id}`,
  library: "/library" as const satisfies Route,
};

/** Адрес экрана сущности: графа, чата, документа или источника. */
export type ScreenHref = ReturnType<
  (typeof routes)["graph" | "chat" | "document" | "source"]
>;

const SCREEN_BY_SEGMENT = {
  graphs: "graph",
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

export function isGraphEditorPath(pathname: string): boolean {
  return pathname.startsWith("/graphs/");
}

export function isHomePath(pathname: string): boolean {
  return pathname === routes.home;
}

export function isLibraryPath(pathname: string): boolean {
  return pathname === routes.library;
}
