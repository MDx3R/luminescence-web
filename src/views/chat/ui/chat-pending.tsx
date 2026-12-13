import type { ChatStatus } from "@/entities/chat";
import { Composer } from "@/features/send-message";
import { cn } from "@/shared/lib/utils";
import { RingSpinner } from "@/shared/ui/ring-spinner";
import { ChatHeader } from "@/widgets/chat-thread";

export interface ChatPendingProps {
  title?: string;
  scopeLabel?: string;
  status?: ChatStatus;
  className?: string;
}

/** Плейсхолдер экрана чата на время гидрации или загрузки переписки в Suspense. */
export function ChatPending({
  title = "Чат",
  scopeLabel = "Без папки",
  status = "idle",
  className,
}: ChatPendingProps) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col bg-bg", className)}>
      <ChatHeader title={title} scopeLabel={scopeLabel} status={status} />

      <div
        role="status"
        aria-label="Загружаем переписку"
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[var(--space-2)] px-[var(--space-6)] text-[length:var(--text-sm)] text-subtle"
      >
        <RingSpinner label="Загружаем переписку" />
        <span>Загружаем переписку…</span>
      </div>

      <div className="shrink-0 px-[var(--space-6)] pt-[var(--space-2)] pb-[var(--space-5)]">
        <div className="mx-auto w-full max-w-[var(--column-w)] opacity-60">
          <Composer
            value=""
            placeholder="Спросить или позвать @агента…"
            inputAriaLabel="Сообщение агенту"
            sendDisabled
          />
        </div>
      </div>
    </div>
  );
}
