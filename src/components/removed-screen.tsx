/** Экран удалённой сущности: остаётся, пока не открыт другой, и пока удаление можно отменить. */
export function RemovedScreen({
  title,
  note,
}: {
  title: string;
  note: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-11 shrink-0 items-center border-b border-border px-4">
        <h1 className="truncate text-title font-semibold text-subtle-foreground">
          {title}
        </h1>
      </header>
      <p className="p-6 text-center text-ui text-subtle-foreground">{note}</p>
    </div>
  );
}
