export type SourceKind = "file" | "link" | "chat" | "folder-document";

/** Источник библиотеки: каждое сохранение создаёт новую версию. */
export type Source = {
  id: string;
  name: string;
  kind: SourceKind;
  version: number;
  tags: string[];
};
