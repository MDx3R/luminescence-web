import { ChatHeaderFrame } from "@/features/chats/components/chat-header";
import type { ChatStatus } from "@/features/folders/model";

/**
 * Каркас чата, пока тело ещё не пришло: шапка (папка / чат) и поле ввода,
 * строка загрузки стоит в ленте. Маршрут при этом не меняется.
 */
export function ChatPending({
  title = "",
  folderName = "",
  status,
  statusReason,
}: {
  title?: string;
  folderName?: string;
  status?: ChatStatus;
  statusReason?: string;
}) {
  return (
    <div className="flex h-full min-w-0 flex-col">
      <ChatHeaderFrame
        title={title}
        folderName={folderName}
        status={status}
        statusReason={statusReason}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <p
          role="status"
          className="mx-auto px-6 pt-6 text-center text-base text-subtle-foreground"
        >
          Загрузка чата…
        </p>
      </div>
      <div className="shrink-0 px-6 pb-4">
        <div className="mx-auto rounded-xl border border-input bg-surface p-4 shadow-hairline">
          <p className="font-sans text-base text-edge">
            Спросите что-нибудь… # — документ или источник
          </p>
        </div>
      </div>
    </div>
  );
}
