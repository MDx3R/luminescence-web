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
        "flex flex-col gap-1.5 self-end rounded-xl bg-separator px-[13px] py-[9px] leading-normal",
        compact ? "max-w-[92%] px-3 text-body" : "max-w-[78%] text-title"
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
