"use client";

import { ArrowRight, Check } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SourceBookIcon } from "@/features/chats/components/step-style";
import { cn } from "@/lib/utils";

/** Вместе с «Сохранить как источник» действий не больше пяти. */
const MAX_ACTIONS = 5;
/** Сколько демо «собирает Markdown» перед сохранением. */
const SAVE_DELAY_MS = 1200;

type SaveState = "idle" | "saving" | "saved";

/**
 * Что дальше: вопросы-продолжения деревом глубины 1 и, если ответ можно
 * сохранить, последний пункт «Сохранить как источник».
 */
export function FollowUps({
  questions,
  savableAs,
  onAsk,
}: {
  questions: string[];
  savableAs?: string;
  onAsk: (question: string) => void;
}) {
  const [saveState, setSaveState] = useSaveDemo();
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
    <ul aria-label="Что дальше" className="-mt-1 flex max-w-[560px] flex-col">
      {asks.map((question, index) => (
        <FollowUpItem key={question} last={index === count - 1}>
          <button
            type="button"
            onClick={() => onAsk(question)}
            className={followUpRowClassName(true)}
          >
            {question}
            <ArrowRight
              aria-hidden
              className="ml-auto size-3.5 -translate-x-1 stroke-[2.25] text-accent opacity-0 transition duration-150 group-hover/fu:translate-x-0 group-hover/fu:opacity-100"
            />
          </button>
        </FollowUpItem>
      ))}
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
                  <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-label-blue-soft text-label-blue">
                    <SourceBookIcon className="size-3" strokeWidth={2.6} />
                  </span>
                  <span className="font-medium text-label-blue">
                    Сохранить как источник
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  Ассистент соберёт ответ в Markdown и добавит его в источники
                </TooltipContent>
              </Tooltip>
            ) : (
              <p
                ref={statusRef}
                tabIndex={-1}
                className={cn(followUpRowClassName(false), "outline-none")}
              >
                {saveState === "saving" ? (
                  <>
                    <Spinner className="size-3.5 text-accent" />
                    Собираю Markdown…
                  </>
                ) : (
                  <>
                    <Check
                      aria-hidden
                      className="size-3.5 stroke-[2.2] text-success"
                    />
                    <span>
                      Сохранено в источники ·{" "}
                      <span className="font-mono text-meta text-foreground">
                        {savableAs}
                      </span>
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </FollowUpItem>
      )}
    </ul>
  );
}

/** Строка дерева: 13px, приглушённый текст, подсветка не заходит на уголок. */
function followUpRowClassName(interactive: boolean) {
  return cn(
    "relative isolate flex min-h-[30px] w-fit max-w-full items-center gap-2 rounded-md py-1 pr-2.5 pl-6 text-left text-body leading-[1.45] text-muted-foreground before:absolute before:inset-y-0 before:right-0 before:left-[18px] before:-z-10 before:rounded-md",
    interactive
      ? "group/fu cursor-pointer hover:text-foreground hover:before:bg-hover"
      : "cursor-default"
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
        className="absolute top-0 left-2 h-1/2 w-2.5 rounded-bl-lg border-b border-l border-input"
      />
      {!last && (
        <span
          aria-hidden
          className="absolute top-1/2 bottom-0 left-2 w-px bg-input"
        />
      )}
      {children}
    </li>
  );
}

/** Демо-сохранение: «собираю» и через паузу «сохранено». */
function useSaveDemo() {
  const [state, setState] = useState<SaveState>("idle");

  useEffect(() => {
    if (state !== "saving") return;
    const timer = setTimeout(() => setState("saved"), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [state]);

  return [state, setState] as const;
}
