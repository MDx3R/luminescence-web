"use client";

import { citedSource } from "@/features/chats/answer";
import { CitationButton } from "@/features/chats/components/citation";
import type { AssistantMessage } from "@/features/chats/model";
import { cn } from "@/lib/utils";

/** Текст ответа: абзацы со ссылками и блоки кода; у пишущегося — курсор. */
export function AnswerBody({
  message,
  onCitationClick,
  className,
}: {
  message: AssistantMessage;
  /** Без него ссылки только подсказывают источник. */
  onCitationClick?: () => void;
  className?: string;
}) {
  const lastIndex = message.blocks.length - 1;

  return (
    <div
      className={cn("flex flex-col gap-3 text-[14px] leading-[1.7]", className)}
    >
      {message.blocks.map((block, index) =>
        block.kind === "code" ? (
          <pre
            key={index}
            className="border-border text-label rounded-[10px] border bg-surface px-3.5 py-3 font-mono leading-[1.65] break-words whitespace-pre-wrap"
          >
            {block.text}
          </pre>
        ) : block.kind === "quote" ? (
          <blockquote
            key={index}
            className="border-l-2 border-border-strong py-1 pl-4 text-ink"
          >
            {block.text}
          </blockquote>
        ) : (
          <p key={index}>
            {block.content.map((part, partIndex) =>
              typeof part === "string" ? (
                part
              ) : (
                <CitationButton
                  key={partIndex}
                  citation={part.citation}
                  source={citedSource(message, part.citation)}
                  onClick={onCitationClick}
                />
              )
            )}
            {message.status === "streaming" && index === lastIndex && (
              <span
                aria-hidden
                className="animate-blink bg-foreground ml-0.5 inline-block h-3.5 w-[7px] align-[-2px]"
              />
            )}
          </p>
        )
      )}
    </div>
  );
}
