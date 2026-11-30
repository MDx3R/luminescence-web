"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

import { Icon } from "@/components/icon";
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

export type PermissionFile = {
  name: string;
  meta: string;
  active?: boolean;
};

export type PermissionViewProps = {
  title: string;
  subtitle?: string | null;
  icon: "web" | "delete";
  danger?: boolean;
  allowLabel: string;
  files?: readonly PermissionFile[];
  draft: string;
  onDraftChange: (value: string) => void;
  onReject: () => void;
  onAllow: () => void;
  onReplyInWords?: () => void;
  replaceActionsWhenFilled?: boolean;
  step?: number;
  total?: number;
  canPrev?: boolean;
  canNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  className?: string;
};

/** Карточка запроса разрешения (презентационный компонент). */
export function PermissionView({
  title,
  subtitle,
  icon,
  danger = false,
  allowLabel,
  files,
  draft,
  onDraftChange,
  onReject,
  onAllow,
  onReplyInWords,
  replaceActionsWhenFilled = false,
  step = 0,
  total = 1,
  canPrev = false,
  canNext = false,
  onPrev,
  onNext,
  className,
}: PermissionViewProps) {
  const filled = draft.trim() !== "";
  const many = total > 1;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);

  return (
    <div
      className={cn(
        "rounded-[var(--radius-xl)] border border-line-control bg-surface p-4 text-ink shadow-hairline",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="inline-flex items-center gap-[var(--space-2-5)]">
          <span
            aria-hidden
            className="ml-[11px] size-1.5 shrink-0 rounded-pill bg-wait"
          />
          <span className="text-[12px] leading-[1.35] font-medium text-subtle">
            Нужно разрешение
          </span>
        </span>
        <span className="flex-1" />
        {many && (
          <>
            <PagerButton
              label="Предыдущий запрос"
              disabled={!canPrev}
              onClick={() => onPrev?.()}
            >
              <Icon name="chevron-left" size="sm" />
            </PagerButton>
            <span className="text-[12px] leading-[1.35] font-medium text-subtle">
              {`${step + 1} из ${total}`}
            </span>
            <PagerButton
              label="Следующий запрос"
              disabled={!canNext}
              onClick={() => onNext?.()}
            >
              <Icon name="chevron-right" size="sm" />
            </PagerButton>
          </>
        )}
      </div>
      <div className="mt-3 flex items-start gap-2 pb-2">
        <ConfirmationTile icon={icon} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
          <h2 className="text-[16px] leading-[1.4] font-semibold">{title}</h2>
          {subtitle && (
            <span className="text-[14px] leading-[1.4] text-subtle">
              {subtitle}
            </span>
          )}
          {files && files.length > 0 && (
            <div className="mt-1.5 -ml-9 flex w-[calc(100%+36px)] flex-col">
              {files.map((file) => (
                <button
                  key={file.name}
                  type="button"
                  className={cn(
                    "flex h-[var(--row-h)] w-full cursor-pointer items-center gap-2 rounded-sm border-0 bg-transparent pr-2 pl-1.5 text-left text-[14px] leading-[1.4] text-ink hover:bg-hover",
                    file.active && "bg-hover"
                  )}
                >
                  <Icon
                    name="document"
                    size="md"
                    className="text-muted"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <span className="ml-auto shrink-0 text-subtle">
                    {file.meta}
                  </span>
                </button>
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
            className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center text-faint"
          >
            <Icon name="pencil" size="md" />
          </span>
          <textarea
            ref={textareaRef}
            rows={1}
            value={draft}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filled) {
                event.preventDefault();
                event.stopPropagation();
                onReplyInWords?.();
              }
            }}
            placeholder="Или скажите, что сделать иначе…"
            aria-label="Свой вариант"
            className="min-w-0 flex-1 resize-none overflow-hidden border-0 bg-transparent p-0 text-[16px] leading-[1.5] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <div
          className={cn("flex shrink-0 items-center gap-1.5", filled && "ml-auto")}
        >
          {filled && replaceActionsWhenFilled ? (
            <button
              type="button"
              onClick={() => onReplyInWords?.()}
              className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-md border border-line-strong bg-surface px-3 text-ui-row text-ink hover:bg-hover"
            >
              Ответить
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onReject}
                className="inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-md border border-transparent bg-transparent px-3 text-ui-row text-muted hover:bg-hover"
              >
                Отклонить
              </button>
              <button
                type="button"
                onClick={onAllow}
                className={cn(
                  "inline-flex h-[var(--row-h)] cursor-pointer items-center rounded-md border border-transparent px-3 text-ui-row font-medium text-on-ink",
                  danger ? "bg-danger" : "bg-ink"
                )}
              >
                {allowLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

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
      <PermissionView
        title={confirmation.title}
        subtitle={confirmation.subtitle}
        icon={confirmation.icon}
        danger={confirmation.danger}
        allowLabel={confirmation.allowLabel}
        files={confirmation.files}
        draft={asks.confirmationDraft}
        onDraftChange={(value) => setAsks(setConfirmationDraft(asks, value))}
        onReject={() => setAsks(rejectConfirmation(asks))}
        onAllow={() => setAsks(allowConfirmation(asks))}
        onReplyInWords={() => setAsks(replyInWords(asks))}
        replaceActionsWhenFilled
        step={step}
        total={asks.confirmations.length}
        canPrev={step > 0}
        canNext={step < asks.confirmations.length - 1 && currentDecided}
        onPrev={() => setAsks(showConfirmation(asks, step - 1))}
        onNext={() => setAsks(showConfirmation(asks, step + 1))}
      />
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
      className="inline-flex size-[var(--icon-md)] cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted hover:bg-hover hover:text-ink disabled:cursor-default disabled:text-faint disabled:hover:bg-transparent [&_svg]:size-[var(--icon-sm)]"
    >
      {children}
    </button>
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
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md",
        danger
          ? "bg-danger-tint text-danger"
          : "bg-cite-tint text-cite"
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
              className="flex items-center gap-2 text-ui-row text-muted"
            >
              {allowed ? (
                <Icon
                  name="check"
                  size="md"
                  className="text-success"
                  aria-hidden
                />
              ) : (
                <Icon
                  name="close"
                  size="md"
                  className="text-subtle"
                  aria-hidden
                />
              )}
              <span>{decision.line}</span>
            </div>
          );
        })}
      </div>
      {middle && <p className="text-ui">{middle}</p>}
      {closing && <p className="text-ui">{closing}</p>}
    </div>
  );
}
