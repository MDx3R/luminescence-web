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
          className="mx-auto max-w-[720px] px-6 pt-24 text-center text-ui text-subtle-foreground"
        >
          Загрузка чата…
        </p>
      </div>
      <div className="shrink-0 pr-8 pb-[18px] pl-6">
        <div className="mx-auto max-w-[720px] rounded-[14px] border border-input bg-surface shadow-hairline">
          <div className="px-3.5 pt-2.5 pb-1">
            <p className="min-h-[42px] font-sans text-[14px] leading-[1.5] text-edge">
              Спросите что-нибудь… # — документ или источник
            </p>
          </div>
          <div className="h-[42px]" aria-hidden />
        </div>
      </div>
    </div>
  );
}
