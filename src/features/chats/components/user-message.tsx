import type { UserMessage } from "@/features/chats/model";
import { cn } from "@/lib/utils";

/**
 * Сообщение пользователя справа; фрагмент документа, если он отправлен
 * вместе с вопросом, — цитатой над текстом.
 */
export function UserMessageBubble({
  message,
  compact = false,
}: {
  message: UserMessage;
  /** Узкая панель рядом с документом: мельче шрифт, шире пузырь. */
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 self-end bg-separator",
        compact
          ? "max-w-[92%] rounded-xl px-3 py-[9px] text-body leading-normal"
          : "max-w-[80%] rounded-[14px] px-3.5 py-2.5 text-[14px] leading-[1.6]"
      )}
    >
      {message.quote && (
        <blockquote className="flex flex-col gap-0.5 border-l-2 border-accent-border py-0.5 pl-[9px]">
          <span className="font-mono text-caption text-muted-foreground">
            {message.quote.path}
          </span>
          <span className="text-label text-body-foreground">
            {message.quote.text}
          </span>
        </blockquote>
      )}
      <p className="whitespace-pre-wrap">{message.text}</p>
    </div>
  );
}
