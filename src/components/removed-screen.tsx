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
      <header className="border-line flex h-11 shrink-0 items-center border-b px-4">
        <h1 className="text-ui-title text-subtle truncate font-semibold">
          {title}
        </h1>
      </header>
      <p className="text-subtle p-6 text-center text-ui">{note}</p>
    </div>
  );
}
