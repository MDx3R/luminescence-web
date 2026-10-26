"use client";

import { citedSource } from "@/features/chats/answer";
import { CitationButton } from "@/features/chats/components/citation";
import type { AssistantMessage } from "@/features/chats/model";

/** Текст ответа: абзацы со ссылками и блоки кода; у пишущегося — курсор. */
export function AnswerBody({
  message,
  onCitationClick,
}: {
  message: AssistantMessage;
  onCitationClick: () => void;
}) {
  const lastIndex = message.blocks.length - 1;

  return (
    <div className="flex flex-col gap-2.5 text-title leading-[1.6]">
      {message.blocks.map((block, index) =>
        block.kind === "code" ? (
          <pre
            key={index}
            className="rounded-lg border border-border bg-surface px-3 py-2.5 font-mono text-label leading-[1.6] break-words whitespace-pre-wrap"
          >
            {block.text}
          </pre>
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
                className="ml-0.5 inline-block h-3.5 w-[7px] animate-blink bg-foreground align-[-2px]"
              />
            )}
          </p>
        )
      )}
    </div>
  );
}
