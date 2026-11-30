"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Вместе с «Сохранить как источник» действий не больше пяти. */
const MAX_ACTIONS = 5;
/** Сколько демо «собирает Markdown» перед сохранением. */
const SAVE_DELAY_MS = 1200;

type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Что дальше: вопросы-продолжения деревом глубины 1 и, если ответ можно
 * сохранить, последний пункт «Сохранить как источник».
 */
export function FollowUps({
  questions,
  savableAs,
  onAsk,
  initialSaveState = "idle",
  hoverIndex,
}: {
  questions: string[];
  savableAs?: string;
  onAsk: (question: string) => void;
  initialSaveState?: SaveState;
  hoverIndex?: number;
}) {
  const [saveState, setSaveState] = useSaveDemo(initialSaveState);
  // Нажатая кнопка исчезает: фокус переходит на строку статуса.
  const statusRef = useRef<HTMLParagraphElement>(null);
  const saving = saveState === "saving";
  useEffect(() => {
    if (saving) statusRef.current?.focus();
  }, [saving]);
  const asks = questions.slice(0, savableAs ? MAX_ACTIONS - 1 : MAX_ACTIONS);
  const count = asks.length + (savableAs ? 1 : 0);
  if (count === 0) return null;

  return (
    <ul
      aria-label="Что дальше"
      className="flex w-full max-w-[560px] flex-col"
    >
      {asks.map((question, index) => {
        const hovered = hoverIndex === index;
        return (
          <FollowUpItem key={question} last={index === count - 1}>
            <button
              type="button"
              onClick={() => onAsk(question)}
              className={followUpRowClassName(true, hovered)}
            >
              <span>{question}</span>
              <span
                aria-hidden
                className={cn(
                  "ml-auto inline-flex text-accent transition duration-150",
                  hovered
                    ? "opacity-100"
                    : "-translate-x-1 opacity-0 group-hover/fu:translate-x-0 group-hover/fu:opacity-100"
                )}
              >
                <Icon name="arrow-right" size="md" />
              </span>
            </button>
          </FollowUpItem>
        );
      })}
      {savableAs && (
        <FollowUpItem last>
          {/* Область озвучки есть до нажатия, иначе смену статуса не прочтут. */}
          <div aria-live="polite">
            {saveState === "idle" ? (
              <Tooltip>
                <TooltipTrigger
                  onClick={() => setSaveState("saving")}
                  className={followUpRowClassName(true)}
                >
                  <span
                    aria-hidden
                    className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-cite-tint text-cite"
                  >
                    <Icon name="sources" size="sm" />
                  </span>
                  <span className="font-medium text-cite">
                    Сохранить как источник
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  Агент соберёт ответ в Markdown и добавит его в источники
                </TooltipContent>
              </Tooltip>
            ) : saveState === "saving" ? (
              <p
                ref={statusRef}
                tabIndex={-1}
                className={cn(followUpRowClassName(false), "outline-none")}
              >
                <span
                  aria-hidden
                  className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-accent-tint text-accent"
                >
                  <Icon name="loader-circle" size="sm" />
                </span>
                <span>В работе</span>
              </p>
            ) : saveState === "error" ? (
              <p
                ref={statusRef}
                tabIndex={-1}
                className={cn(followUpRowClassName(false), "outline-none")}
              >
                <span
                  aria-hidden
                  className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-danger-tint text-danger"
                >
                  <Icon name="circle-alert" size="sm" />
                </span>
                <span>Не удалось сохранить</span>
                <button
                  type="button"
                  onClick={() => setSaveState("saving")}
                  className="cursor-pointer border-0 bg-transparent p-0 text-accent-ink"
                >
                  Повторить
                </button>
              </p>
            ) : (
              <p
                ref={statusRef}
                tabIndex={-1}
                className={cn(followUpRowClassName(false), "outline-none")}
              >
                <span
                  aria-hidden
                  className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-success-tint text-success"
                >
                  <Icon name="check" size="sm" />
                </span>
                <span>
                  Сохранено как{" "}
                  <span className="font-medium text-ink">{savableAs}</span>
                </span>
              </p>
            )}
          </div>
        </FollowUpItem>
      )}
    </ul>
  );
}

/** Строка дерева: 16px, приглушённый текст, подсветка не заходит на уголок. */
function followUpRowClassName(interactive: boolean, hovered = false) {
  return cn(
    "relative isolate flex min-h-[var(--row-h)] w-fit max-w-full items-center gap-[var(--space-2)] rounded-[var(--radius-sm)] border-0 bg-transparent py-[var(--space-1)] pr-[10px] pl-[var(--space-6)] text-left text-[16px] leading-[1.5] text-muted before:absolute before:inset-y-0 before:right-0 before:left-[18px] before:-z-10 before:rounded-[var(--radius-sm)]",
    interactive
      ? "group/fu cursor-pointer hover:text-ink hover:before:bg-hover"
      : "cursor-default hover:text-muted hover:before:bg-transparent",
    hovered && "text-ink before:bg-hover"
  );
}

/** Пункт дерева: скруглённый уголок и вертикаль к следующему пункту. */
function FollowUpItem({
  last,
  children,
}: {
  last: boolean;
  children: ReactNode;
}) {
  return (
    <li className="relative">
      <span
        aria-hidden
        className="box-border absolute top-0 left-[var(--space-2)] h-1/2 w-[10px] rounded-bl-[var(--radius-md)] border-b border-l border-line-control"
      />
      {!last && (
        <span
          aria-hidden
          className="absolute top-1/2 bottom-0 left-[var(--space-2)] w-px bg-line-control"
        />
      )}
      {children}
    </li>
  );
}

/** Демо-сохранение: «собираю» и через паузу «сохранено». */
function useSaveDemo(initial: SaveState) {
  const [state, setState] = useState<SaveState>(initial);

  useEffect(() => {
    if (state !== "saving") return;
    const timer = setTimeout(() => setState("saved"), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  return [state, setState] as const;
}
