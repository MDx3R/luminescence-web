"use client";

import { ArrowUp, RotateCw } from "lucide-react";
import { type ComponentProps, useState } from "react";

import { AssistantSparkIcon, SendToChatIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  INLINE_ACTIONS,
  type InlineAction,
} from "@/features/documents/inline-actions";
import { cn } from "@/lib/utils";

const panelClassName =
  "absolute z-20 w-[430px] rounded-xl border border-border-strong bg-surface text-body leading-[1.45] shadow-dialog";

/**
 * ИИ-панель под выделением: свой запрос, отправка фрагмента в чат
 * и готовые действия.
 */
export function InlineAskPanel({
  citeHint,
  sendToChatLabel,
  onAsk,
  onSendToChat,
  onAction,
  style,
}: {
  /** Откуда «Подобрать источник» берёт ссылку. */
  citeHint: string;
  sendToChatLabel: string;
  onAsk: (request: string) => void;
  onSendToChat: (request: string) => void;
  onAction: (action: InlineAction) => void;
  style: ComponentProps<"div">["style"];
}) {
  const [request, setRequest] = useState("");
  const trimmed = request.trim();

  return (
    <div
      role="dialog"
      aria-label="Изменить фрагмент"
      style={style}
      className={cn(panelClassName, "overflow-hidden")}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (trimmed) onAsk(trimmed);
        }}
        className="flex items-start gap-2 border-b border-separator py-2.5 pr-2.5 pl-3"
      >
        <AssistantSparkIcon className="mt-1.5 size-[15px] shrink-0 text-accent" />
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
            className="w-full resize-none bg-transparent py-[3px] leading-normal outline-none placeholder:text-subtle-foreground"
          />
        </label>
        <div className="flex flex-col gap-1">
          <IconButton
            type="submit"
            size="sm"
            label="Отправить: изменить фрагмент · Enter"
            tooltipAlign="end"
            disabled={!trimmed}
            className="h-7 w-[30px] rounded-[7px] bg-foreground text-background hover:bg-foreground/85 hover:text-background disabled:hover:bg-foreground [&_svg]:size-3.5"
          >
            <ArrowUp className="stroke-[2.2]" />
          </IconButton>
          <IconButton
            size="sm"
            label={sendToChatLabel}
            tooltipAlign="end"
            onClick={() => onSendToChat(trimmed)}
            className="h-7 w-[30px] rounded-[7px] border border-input bg-surface text-foreground [&_svg]:size-[15px]"
          >
            <SendToChatIcon />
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
                className="inline-flex w-[22px] shrink-0 justify-center font-mono text-meta whitespace-nowrap text-muted-foreground"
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
  style,
}: {
  label: string;
  assistantName: string;
  onAccept: () => void;
  onReject: () => void;
  /** Без него вариант один: свой запрос не перебирается. */
  onRetry?: () => void;
  onRefine: () => void;
  style: ComponentProps<"div">["style"];
}) {
  return (
    <div
      role="dialog"
      aria-label="Предложенная правка"
      style={style}
      className={panelClassName}
    >
      <div className="flex items-center gap-2 px-3 pt-2.5 pb-2">
        <AssistantSparkIcon className="size-3.5 text-accent" />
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
          className="h-7 cursor-pointer rounded-md bg-foreground px-3 text-ui font-medium text-background hover:bg-foreground/85"
        >
          Принять
        </button>
        <button
          type="button"
          onClick={onReject}
          className="h-7 cursor-pointer rounded-md border border-border-strong bg-surface px-2.5 text-ui hover:bg-hover"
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
            <RotateCw />
          </IconButton>
        )}
        <div className="flex-1" />
        <button
          type="button"
          onClick={onRefine}
          className="h-7 cursor-pointer rounded-md px-2 text-label text-muted-foreground hover:bg-hover"
        >
          Уточнить
        </button>
      </div>
    </div>
  );
}
