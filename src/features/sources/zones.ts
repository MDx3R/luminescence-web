import type { IconName } from "@/components/icon";

/** Четыре зоны колонки на кадре «Источники». Источники открыты сразу. */
export const sourceColumnZones = [
  { id: "areas", label: "Области", icon: "sources" },
  { id: "tags", label: "Теги", icon: "hash" },
  { id: "bases", label: "Базы знаний", icon: "database" },
  { id: "sources", label: "Источники", icon: "library" },
] as const satisfies readonly {
  id: string;
  label: string;
  icon: IconName;
}[];

export type SourceColumnZone = (typeof sourceColumnZones)[number]["id"];

export function sourceColumnTitle(zone: SourceColumnZone): string {
  return (
    sourceColumnZones.find((item) => item.id === zone)?.label ?? "Источники"
  );
}
