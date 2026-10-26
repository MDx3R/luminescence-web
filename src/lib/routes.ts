import type { Route } from "next";

export const routes = {
  graph: (id: string) => `/graphs/${id}` as Route,
  chat: (id: string) => `/chats/${id}` as Route,
  document: (id: string) => `/documents/${id}` as Route,
  source: (id: string) => `/sources/${id}` as Route,
  library: "/library" as Route,
};

export function isGraphEditorPath(pathname: string): boolean {
  return pathname.startsWith("/graphs/");
}

export function isLibraryPath(pathname: string): boolean {
  return pathname === routes.library;
}
