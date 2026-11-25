"use client";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { UserMessage } from "@/features/chats/model";
import { cn } from "@/lib/utils";

/**
 * Сообщение пользователя справа; фрагмент документа, если он отправлен
 * вместе с вопросом, — цитатой над текстом.
 */
export function UserMessageBubble({
  message,
  compact = false,
  onEditAsk,
}: {
  message: UserMessage;
  /** Узкая панель рядом с документом: мельче шрифт, шире пузырь. */
  compact?: boolean;
  /** Снова открыть вопрос агента на месте поля ввода. */
  onEditAsk?: (index: number) => void;
}) {
  if (message.asks) {
    return (
      <div
        role="group"
        aria-label="Ваши ответы"
        className="bg-separator flex w-full max-w-[min(340px,80%)] flex-col self-end rounded-[14px] p-1.5"
      >
        {message.asks.map((ask, index) => (
          <div
            key={ask.prompt}
            className="group hover:bg-active relative flex flex-col gap-px rounded-[9px] py-1.5 pr-[34px] pl-2"
          >
            <span className="text-label text-subtle-foreground">
              {ask.prompt}
            </span>
            <span
              className={cn(
                "text-[14px] leading-[1.5]",
                ask.skipped && "text-subtle-foreground"
              )}
            >
              {ask.skipped ? "Пропущено · решит агент" : ask.text}
            </span>
            {onEditAsk && (
              <IconButton
                label="Изменить ответ"
                size="action"
                tooltipSide="left"
                onClick={() => onEditAsk(index)}
                className="absolute top-1/2 right-1 -mt-[13px] opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              >
                <Icon name="pencil" size="md" />
              </IconButton>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "bg-separator flex flex-col gap-1.5 self-end",
        compact
          ? "rounded-xl text-body max-w-[92%] px-3 py-[9px] leading-normal"
          : "max-w-[80%] rounded-[14px] px-3.5 py-2.5 text-[14px] leading-[1.6]"
      )}
    >
      {message.quote && (
        <blockquote className="border-accent-border flex flex-col gap-0.5 border-l-2 py-0.5 pl-[9px]">
          <span className="text-caption text-muted-foreground font-mono">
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
