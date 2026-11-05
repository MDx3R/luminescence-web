"use client";

import { Pencil } from "lucide-react";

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
        className="flex w-full max-w-[min(340px,80%)] flex-col self-end rounded-[14px] bg-separator p-1.5"
      >
        {message.asks.map((ask, index) => (
          <div
            key={ask.prompt}
            className="group relative flex flex-col gap-px rounded-[9px] py-1.5 pr-[34px] pl-2 hover:bg-active"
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
                <Pencil className="stroke-[2.25]" />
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
