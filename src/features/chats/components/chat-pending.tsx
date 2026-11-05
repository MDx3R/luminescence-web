/** Пока чат читается из моков: и для маршрута, и для внутреннего Suspense. */
export function ChatPending() {
  return (
    <p
      role="status"
      className="px-6 pt-24 text-center text-ui text-subtle-foreground"
    >
      Загрузка чата…
    </p>
  );
}
