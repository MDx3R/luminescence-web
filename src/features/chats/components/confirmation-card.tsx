"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  File,
  Globe,
  Trash2,
  X,
} from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from "react";

import {
  allowConfirmation,
  currentConfirmation,
  rejectConfirmation,
  replyInWords,
  setConfirmationDraft,
  showConfirmation,
} from "@/features/chats/asks";
import { AskSlot } from "@/features/chats/components/ask-slot";
import type { ConfirmationDecision } from "@/features/chats/model";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { cn } from "@/lib/utils";

/**
 * Запрос разрешения на месте поля ввода. Enter подтверждает, Esc
 * отклоняет, слова в поле заменяют кнопки и уходят как ответ.
 * «Всегда в этом чате» на артборде нет: у безопасного действия только
 * «Разрешить».
 */
export function ConfirmationCard() {
  const asks = useChatStore((state) => state.asks);
  const setAsks = useChatStore((state) => state.setAsks);
  const cardRef = useRef<HTMLDivElement>(null);
  const confirmation = currentConfirmation(asks);

  useEffect(() => {
    cardRef.current?.focus();
  }, []);

  if (!confirmation) return null;

  const words = asks.confirmationDraft.trim();
  const filled = words !== "";
  const many = asks.confirmations.length > 1;
  const step = asks.confirmationAt ?? 0;
  const currentDecided = asks.decisions.some(
    (item) => item.confirmationId === confirmation.id
  );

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
      cardRef={cardRef}
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-1.5 shrink-0 rounded-full bg-warning"
          />
          <span className="text-ui-meta text-subtle-foreground">
            Нужно разрешение
          </span>
        </span>
        <span className="flex-1" />
        {many && (
          <>
            <PagerButton
              label="Предыдущий запрос"
              disabled={step === 0}
              onClick={() => setAsks(showConfirmation(asks, step - 1))}
            >
              <ChevronLeft />
            </PagerButton>
            <span className="text-ui-meta text-subtle-foreground tabular-nums">
              {step + 1} из {asks.confirmations.length}
            </span>
            <PagerButton
              label="Следующий запрос"
              disabled={
                step >= asks.confirmations.length - 1 || !currentDecided
              }
              onClick={() => setAsks(showConfirmation(asks, step + 1))}
            >
              <ChevronRight />
            </PagerButton>
          </>
        )}
      </div>
      <div className="mt-3 flex items-start gap-2 pb-2">
        <ConfirmationTile icon={confirmation.icon} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
          <h2 className="text-ui-title">{confirmation.title}</h2>
          {confirmation.subtitle && (
            <span className="text-ui-row text-subtle-foreground">
              {confirmation.subtitle}
            </span>
          )}
          {confirmation.files && confirmation.files.length > 0 && (
            <div className="mt-1.5 -ml-10 flex flex-col">
              {confirmation.files.map((file) => (
                <div
                  key={file.name}
                  className="flex h-row-h items-center gap-2 rounded-lg px-2 text-ui-row"
                >
                  <File
                    aria-hidden
                    className="size-icon-md shrink-0 text-muted-foreground"
                  />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="text-subtle-foreground">{file.meta}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className={cn("flex items-end gap-1.5", filled && "flex-wrap")}>
        <label
          className={cn(
            "flex min-w-0 flex-1 items-start gap-2 py-1.5",
            filled && "basis-full pb-0"
          )}
        >
          <span
            aria-hidden
            className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center text-edge"
          >
            <PencilMark />
          </span>
          <textarea
            rows={1}
            value={asks.confirmationDraft}
            onChange={(event) =>
              setAsks(setConfirmationDraft(asks, event.target.value))
            }
            onKeyDown={(event) => {
              if (event.key === "Enter" && filled) {
                event.preventDefault();
                event.stopPropagation();
                setAsks(replyInWords(asks));
              }
            }}
            placeholder="Или скажите, что сделать иначе…"
            aria-label="Свой вариант"
            className="min-h-6 min-w-0 flex-1 resize-none border-0 bg-transparent text-base text-ink outline-none placeholder:text-edge"
          />
        </label>
        <div className={cn("flex gap-1.5", filled && "ml-auto")}>
          {filled ? (
            <button
              type="button"
              onClick={() => setAsks(replyInWords(asks))}
              className="inline-flex h-row-h cursor-pointer items-center rounded-lg border border-border-strong bg-surface px-3 text-ui-row text-ink hover:bg-hover"
            >
              Ответить
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setAsks(rejectConfirmation(asks))}
                className="inline-flex h-row-h cursor-pointer items-center rounded-lg border border-transparent bg-transparent px-3 text-ui-row text-muted-foreground hover:bg-hover"
              >
                Отклонить
              </button>
              <button
                type="button"
                onClick={() => setAsks(allowConfirmation(asks))}
                className={cn(
                  "inline-flex h-row-h cursor-pointer items-center rounded-lg border border-transparent px-3 text-ui-row font-medium text-on-ink",
                  confirmation.danger ? "bg-danger-icon" : "bg-ink"
                )}
              >
                {confirmation.allowLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </AskSlot>
  );
}

function PagerButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-icon-md cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground hover:bg-hover hover:text-ink disabled:cursor-default disabled:text-edge disabled:hover:bg-transparent [&_svg]:size-icon-sm"
    >
      {children}
    </button>
  );
}

/** Карандаш без отдельного файла знака: тот же контур, что на карточке. */
function PencilMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.95"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-icon-md"
    >
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </svg>
  );
}

/**
 * Плитка действия на холсте 28px, токена нет: сторона — space-8.
 * Цвета плитки — cite и danger.
 */
function ConfirmationTile({ icon }: { icon: "web" | "delete" }) {
  const danger = icon === "delete";
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
        danger
          ? "bg-danger-soft text-danger-icon"
          : "bg-label-blue-soft text-label-blue"
      )}
    >
      {danger ? (
        <Trash2 className="size-icon-md" />
      ) : (
        <Globe className="size-icon-md" />
      )}
    </span>
  );
}

/** Тихие строки решения и завершающие абзацы под ответом агента. */
export function ConfirmationDecisions({
  decisions,
  middle,
  closing,
}: {
  decisions: ConfirmationDecision[];
  middle?: string | null;
  closing?: string | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        {decisions.map((decision) => {
          const allowed =
            decision.kind === "allow" || decision.kind === "always";
          return (
            <div
              key={decision.confirmationId}
              className="flex items-center gap-2 text-ui-row text-muted-foreground"
            >
              {allowed ? (
                <Check
                  aria-hidden
                  className="size-icon-md shrink-0 text-success"
                />
              ) : (
                <X
                  aria-hidden
                  className="size-icon-md shrink-0 text-subtle-foreground"
                />
              )}
              <span>{decision.line}</span>
            </div>
          );
        })}
      </div>
      {middle && <p className="text-base">{middle}</p>}
      {closing && <p className="text-base">{closing}</p>}
    </div>
  );
}
