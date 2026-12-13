type RemovedScreenProps = {
  title: string;
  note: string;
};

/** Экран удалённой сущности: остаётся, пока не открыт другой, и пока удаление можно отменить. */
function RemovedScreen({ title, note }: RemovedScreenProps) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-[var(--header-h)] shrink-0 items-center border-b border-line px-[var(--space-4)]">
        <h1 className="truncate text-ui-title font-semibold text-subtle">
          {title}
        </h1>
      </header>
      <p className="p-[var(--space-6)] text-center text-ui text-subtle">
        {note}
      </p>
    </div>
  );
}

export { RemovedScreen, type RemovedScreenProps };
