"use client";

import type { KeyboardEvent } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  allowAlways,
  allowConfirmation,
  currentConfirmation,
  rejectConfirmation,
  replyInWords,
  setConfirmationDraft,
} from "@/features/chats/asks";
import { AskSlot } from "@/features/chats/components/ask-slot";
import type { ConfirmationDecision } from "@/features/chats/model";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { cn } from "@/lib/utils";

/**
 * Запрос разрешения на месте поля ввода: разрешить, всегда в этом чате
 * или ответить словами. Модель не вызывается.
 */
export function ConfirmationCard() {
  const asks = useChatStore((state) => state.asks);
  const setAsks = useChatStore((state) => state.setAsks);
  const confirmation = currentConfirmation(asks);
  if (!confirmation) return null;

  const words = asks.confirmationDraft.trim();
  const many = asks.confirmations.length > 1;
  const step = (asks.confirmationAt ?? 0) + 1;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setAsks(rejectConfirmation(asks));
      return;
    }
    const tag = (event.target as HTMLElement).tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (event.key === "Enter") {
      event.preventDefault();
      setAsks(allowConfirmation(asks));
    }
  }

  return (
    <AskSlot
      label={confirmation.title}
      role="alertdialog"
      onKeyDown={onKeyDown}
    >
      <div className="flex h-[34px] items-center gap-1.5 px-3.5">
        <span
          aria-hidden
          className="bg-warning size-1.5 shrink-0 rounded-full"
        />
        <span className="text-label text-subtle-foreground">
          Нужно разрешение
        </span>
        <span className="flex-1" />
        {many && (
          <span className="text-label text-subtle-foreground tabular-nums">
            {step} из {asks.confirmations.length}
          </span>
        )}
      </div>
      <div className="flex items-start gap-2.5 px-3.5 pb-2.5">
        <ConfirmationTile icon={confirmation.icon} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
          <span className="text-[15px] font-medium">{confirmation.title}</span>
          {confirmation.subtitle && (
            <span className="text-subtle-foreground text-ui">
              {confirmation.subtitle}
            </span>
          )}
          {confirmation.files && confirmation.files.length > 0 && (
            <div className="mt-1.5 -ml-2 flex flex-col">
              {confirmation.files.map((file) => (
                <div
                  key={file.name}
                  className="flex h-[30px] items-center gap-2 rounded-md px-2 text-ui"
                >
                  <Icon
                    name="document"
                    size="md"
                    className="text-muted-foreground shrink-0"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="text-subtle-foreground">{file.meta}</span>
                </div>
              ))}
            </div>
          )}
          {confirmation.note && (
            <span className="text-label text-subtle-foreground mt-0.5">
              {confirmation.note}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 px-2 pt-0 pr-2 pb-2 pl-3.5">
        <input
          value={asks.confirmationDraft}
          onChange={(event) =>
            setAsks(setConfirmationDraft(asks, event.target.value))
          }
          onKeyDown={(event) => {
            if (event.key === "Enter" && words !== "") {
              event.preventDefault();
              event.stopPropagation();
              setAsks(replyInWords(asks));
            }
          }}
          placeholder="Или скажите, что сделать иначе…"
          aria-label="Что сделать иначе"
          className="text-body text-foreground placeholder:text-edge h-5 min-w-0 flex-1 border-0 bg-transparent caret-accent outline-none"
        />
        {words !== "" ? (
          <HintedButton tip="Enter" onClick={() => setAsks(replyInWords(asks))}>
            Ответить
          </HintedButton>
        ) : (
          <>
            <Button
              variant="ghost"
              className="h-[30px] rounded-lg px-2.5 text-ui"
              onClick={() => setAsks(rejectConfirmation(asks))}
            >
              <Hint tip="Esc">Отклонить</Hint>
            </Button>
            {confirmation.allowAlways && (
              <Button
                variant="outline"
                className="border-border-strong hover:bg-chrome h-[30px] rounded-lg bg-surface px-[11px] text-ui"
                onClick={() => setAsks(allowAlways(asks))}
              >
                Всегда в этом чате
              </Button>
            )}
            {confirmation.danger ? (
              <button
                type="button"
                onClick={() => setAsks(allowConfirmation(asks))}
                className="bg-danger-icon text-white inline-flex h-[30px] cursor-pointer items-center rounded-lg px-3 text-ui font-medium hover:bg-[#A8380A]"
              >
                <Hint tip="Enter">{confirmation.allowLabel}</Hint>
              </button>
            ) : (
              <Button
                variant="primary"
                className="hover:bg-body-foreground h-[30px] rounded-lg px-3 text-ui font-medium"
                onClick={() => setAsks(allowConfirmation(asks))}
              >
                <Hint tip="Enter">{confirmation.allowLabel}</Hint>
              </Button>
            )}
          </>
        )}
      </div>
    </AskSlot>
  );
}

function ConfirmationTile({ icon }: { icon: "web" | "delete" }) {
  const danger = icon === "delete";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
        danger
          ? "text-danger-icon bg-[#FDEDE4]"
          : "bg-label-blue-soft text-label-blue"
      )}
    >
      {danger ? (
        <Icon name="trash-2" size="md" />
      ) : (
        <Icon name="globe" size="md" />
      )}
    </span>
  );
}

function HintedButton({
  tip,
  onClick,
  children,
}: {
  tip: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <Button
      variant="outline"
      className="border-border-strong hover:bg-chrome h-[30px] rounded-lg bg-surface px-[11px] text-ui"
      onClick={onClick}
    >
      <Hint tip={tip}>{children}</Hint>
    </Button>
  );
}

function Hint({ tip, children }: { tip: string; children: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<span />}>{children}</TooltipTrigger>
      <TooltipContent side="top">{tip}</TooltipContent>
    </Tooltip>
  );
}

/** Тихие строки решения под ответом агента. */
export function ConfirmationDecisions({
  decisions,
}: {
  decisions: ConfirmationDecision[];
}) {
  return (
    <div className="flex flex-col gap-1">
      {decisions.map((decision) => {
        const allowed = decision.kind === "allow" || decision.kind === "always";
        return (
          <div
            key={decision.confirmationId}
            className="text-muted-foreground flex items-center gap-2 text-ui"
          >
            {allowed ? (
              <Icon
                name="check"
                size="md"
                className="shrink-0 text-success"
                aria-hidden
              />
            ) : (
              <Icon
                name="close"
                size="md"
                className="text-subtle-foreground shrink-0"
                aria-hidden
              />
            )}
            <span>{decision.line}</span>
          </div>
        );
      })}
    </div>
  );
}
