import { PendingNote } from "@/components/pending-note";

/** Экран, который ещё не собран: маршрут уже есть, чтобы работала навигация. */
export function ScreenPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-11 shrink-0 items-center border-b border-border px-4">
        <h1 className="truncate text-title font-semibold">{title}</h1>
      </header>
      <PendingNote />
    </div>
  );
}
