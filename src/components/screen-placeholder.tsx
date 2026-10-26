/** Экран, который ещё не собран: маршрут уже есть, чтобы работала навигация. */
export function ScreenPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-11 shrink-0 items-center border-b border-border px-4">
        <h1 className="text-title font-semibold">{title}</h1>
      </header>
      <p className="p-4 text-ui text-subtle-foreground">
        Экран появится в следующих итерациях.
      </p>
    </div>
  );
}
