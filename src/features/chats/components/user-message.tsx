"use client";

import type { ReactNode } from "react";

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
  activeAskIndex,
  children,
}: {
  message: UserMessage;
  /** Узкая панель рядом с документом: мельче шрифт, шире пузырь. */
  compact?: boolean;
  /** Снова открыть вопрос агента на месте поля ввода. */
  onEditAsk?: (index: number) => void;
  activeAskIndex?: number;
  children?: ReactNode;
}) {
  if (message.asks) {
    return (
      <div
        role="group"
        aria-label="Ваши ответы"
        className="flex w-full max-w-full flex-col self-end rounded-[14px] bg-fill p-[var(--space-1-5)]"
      >
        {message.asks.map((ask, index) => (
          <div
            key={ask.prompt}
            className={cn(
              "group relative flex flex-col gap-[1px] rounded-[var(--radius-md)] py-[var(--space-1-5)] pr-[var(--space-8)] pl-[var(--space-2)] hover:bg-selected",
              activeAskIndex === index && "bg-selected"
            )}
          >
            <span className="text-[12px] leading-[1.35] text-subtle">
              {ask.prompt}
            </span>
            <span
              className={cn(
                "text-[14px] leading-[1.4]",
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
                className={cn(
                  "absolute top-1/2 right-[var(--space-1)] -translate-y-1/2 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [&_svg]:size-[var(--icon-md)]",
                  activeAskIndex === index && "opacity-100"
                )}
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
        "self-end bg-fill px-[var(--space-4)] py-[var(--space-3)] text-[16px] leading-[1.5]",
        message.quote && "flex flex-col",
        compact
          ? "max-w-[88%] rounded-[var(--radius-xl)]"
          : "max-w-[80%] rounded-[14px]"
      )}
    >
      {message.quote && (
        <blockquote className="mb-[var(--space-1-5)] flex flex-col gap-[var(--space-0-5)] border-l-2 border-line-strong px-[var(--space-3)] py-[var(--space-1-5)]">
          <span className="font-mono text-[10.5px] text-muted">
            {message.quote.path}
          </span>
          <span className="text-[14px] leading-[1.4] text-muted">
            {message.quote.text}
          </span>
        </blockquote>
      )}
      {children ? (
        children
      ) : (
        <p className="whitespace-pre-wrap">{message.text}</p>
      )}
    </div>
  );
}
