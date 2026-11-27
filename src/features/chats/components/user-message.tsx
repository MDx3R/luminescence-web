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
        className="flex w-full max-w-[80%] flex-col self-end rounded-xl bg-fill p-2"
      >
        {message.asks.map((ask, index) => (
          <div
            key={ask.prompt}
            className="group relative flex flex-col gap-0.5 rounded-lg py-1.5 pr-8 pl-2 hover:bg-selected"
          >
            <span className="text-ui-meta text-subtle">
              {ask.prompt}
            </span>
            <span
              className={cn(
                "text-ui",
                ask.skipped && "text-subtle"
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
                className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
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
        "flex flex-col gap-1.5 self-end bg-fill",
        compact
          ? "max-w-[92%] rounded-xl px-3 py-[9px] text-body-sm leading-normal"
          : "max-w-[80%] rounded-[var(--radius-xl)] px-3.5 py-2.5 text-ui"
      )}
    >
      {message.quote && (
        <blockquote className="flex flex-col gap-0.5 border-l-2 border-accent py-0.5 pl-[9px]">
          <span className="font-mono text-ui-xs text-muted">
            {message.quote.path}
          </span>
          <span className="text-ui-meta text-ink">
            {message.quote.text}
          </span>
        </blockquote>
      )}
      <p className="whitespace-pre-wrap">{message.text}</p>
    </div>
  );
}
