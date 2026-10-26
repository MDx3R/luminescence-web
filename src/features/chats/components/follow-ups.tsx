"use client";

import { Check } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { SaveAsSourceIcon } from "@/components/icons";
import { Spinner } from "@/components/ui/spinner";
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
    <ul
      aria-label="Что дальше"
      className="-mt-0.5 -ml-0.5 flex max-w-[520px] flex-col"
    >
      {asks.map((question, index) => (
        <FollowUpItem key={question} last={index === count - 1}>
          <button
            type="button"
            onClick={() => onAsk(question)}
            className={followUpRowClassName}
          >
            {question}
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
                  className={followUpRowClassName}
                >
                  <SaveAsSourceIcon className="size-3.5 text-source" />
                  Сохранить как источник
                </TooltipTrigger>
                <TooltipContent>
                  Ассистент соберёт ответ в Markdown и добавит его в источники
                </TooltipContent>
              </Tooltip>
            ) : (
              <p
                ref={statusRef}
                tabIndex={-1}
                className={cn(
                  followUpRowClassName,
                  "cursor-default text-muted-foreground outline-none hover:bg-transparent"
                )}
              >
                {saveState === "saving" ? (
                  <>
                    <Spinner className="text-source" />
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

const followUpRowClassName =
  "flex w-full cursor-pointer items-center gap-[7px] rounded-md py-1 pr-2 pl-[22px] text-left text-ui leading-[1.45] text-body-foreground hover:bg-hover";

/** Пункт дерева: вертикальная линия слева и отвод к пункту. */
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
        className={cn(
          "absolute top-0 left-1.5 w-px bg-input",
          last ? "bottom-1/2" : "bottom-0"
        )}
      />
      <span
        aria-hidden
        className="absolute top-1/2 left-1.5 h-px w-2.5 bg-input"
      />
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
