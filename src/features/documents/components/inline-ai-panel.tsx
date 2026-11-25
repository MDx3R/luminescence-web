"use client";

import { useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  INLINE_ACTIONS,
  type InlineAction,
} from "@/features/documents/inline-actions";
import { cn } from "@/lib/utils";

const panelClassName =
  "w-[430px] rounded-xl border border-border-strong bg-surface text-body leading-[1.45] shadow-dialog";

/**
 * ИИ-панель над выделенным фрагментом: свой запрос, отправка в чат
 * и готовые действия.
 */
export function InlineAskPanel({
  citeHint,
  sendToChatLabel,
  onAsk,
  onSendToChat,
  onAction,
}: {
  /** Откуда «Подобрать источник» берёт ссылку. */
  citeHint: string;
  sendToChatLabel: string;
  onAsk: (request: string) => void;
  onSendToChat: (request: string) => void;
  onAction: (action: InlineAction) => void;
}) {
  const [request, setRequest] = useState("");
  const trimmed = request.trim();

  return (
    <div className={cn(panelClassName, "overflow-hidden")}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (trimmed) onAsk(trimmed);
        }}
        className="border-separator flex items-start gap-2 border-b py-2.5 pr-2.5 pl-3"
      >
        <Icon
          name="sparkles"
          size="md"
          className="mt-1.5 shrink-0 text-accent"
        />
        <label className="min-w-0 flex-1">
          <span className="sr-only">Что сделать с фрагментом</span>
          <textarea
            autoFocus
            rows={2}
            value={request}
            onChange={(event) => setRequest(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                if (trimmed) onAsk(trimmed);
              }
            }}
            placeholder="Что сделать с фрагментом? Например: добавь пример из обзора"
            className="placeholder:text-subtle-foreground w-full resize-none bg-transparent py-[3px] leading-normal outline-none"
          />
        </label>
        <div className="flex flex-col gap-1">
          <IconButton
            type="submit"
            size="sm"
            label="Отправить: изменить фрагмент · Enter"
            tooltipAlign="end"
            disabled={!trimmed}
            className="bg-foreground text-background hover:bg-foreground/85 hover:text-background disabled:hover:bg-foreground h-7 w-[30px] rounded-[7px] [&_svg]:size-3.5"
          >
            <Icon name="send" size="md" />
          </IconButton>
          <IconButton
            size="sm"
            label={sendToChatLabel}
            tooltipAlign="end"
            onClick={() => onSendToChat(trimmed)}
            className="border-input text-foreground h-7 w-[30px] rounded-[7px] border bg-surface [&_svg]:size-[15px]"
          >
            <Icon name="send" size="md" />
          </IconButton>
        </div>
      </form>
      <ul aria-label="Действия с фрагментом" className="flex flex-col p-1">
        {INLINE_ACTIONS.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              onClick={() => onAction(action)}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-ui hover:bg-hover"
            >
              <span
                aria-hidden
                className="text-meta text-muted-foreground inline-flex w-[22px] shrink-0 justify-center font-mono whitespace-nowrap"
              >
                {action.glyph}
              </span>
              <span className="flex-1">{action.label}</span>
              {action.id === "cite" && (
                <span className="text-caption text-subtle-foreground">
                  {citeHint}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Предложенная правка: старый текст зачёркнут в документе, здесь — решение. */
export function InlineDiffPanel({
  label,
  assistantName,
  onAccept,
  onReject,
  onRetry,
  onRefine,
}: {
  label: string;
  assistantName: string;
  onAccept: () => void;
  onReject: () => void;
  /** Без него вариант один: свой запрос не перебирается. */
  onRetry?: () => void;
  onRefine: () => void;
}) {
  return (
    <div className={panelClassName}>
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-2">
        <Icon name="sparkles" size="md" className="text-accent" />
        <span className="flex-1 text-ui font-medium">{label}</span>
        <span className="text-meta text-subtle-foreground">
          {assistantName}
        </span>
      </div>
      <div className="flex items-center gap-1.5 px-3 pb-2.5">
        <button
          type="button"
          autoFocus
          onClick={onAccept}
          className="bg-foreground text-background hover:bg-foreground/85 h-7 cursor-pointer rounded-md px-3 text-ui font-medium"
        >
          Принять
        </button>
        <button
          type="button"
          onClick={onReject}
          className="border-border-strong h-7 cursor-pointer rounded-md border bg-surface px-2.5 text-ui hover:bg-hover"
        >
          Отклонить
        </button>
        {onRetry && (
          <IconButton
            size="sm"
            label="Другой вариант"
            onClick={onRetry}
            className="[&_svg]:size-[15px]"
          >
            <Icon name="rotate-cw" size="md" />
          </IconButton>
        )}
        <div className="flex-1" />
        <button
          type="button"
          onClick={onRefine}
          className="text-label text-muted-foreground h-7 cursor-pointer rounded-md px-2 hover:bg-hover"
        >
          Уточнить
        </button>
      </div>
    </div>
  );
}
