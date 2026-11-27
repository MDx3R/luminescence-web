"use client";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Spinner } from "@/components/ui/spinner";
import { answerPlainText } from "@/features/chats/answer";
import { AnswerBody } from "@/features/chats/components/answer-body";
import { CopyButton } from "@/features/chats/components/copy-button";
import { FileEdits } from "@/features/chats/components/file-edits";
import { SourceChips } from "@/features/chats/components/source-chips";
import { UserMessageBubble } from "@/features/chats/components/user-message";
import type { ChatMessage } from "@/features/chats/model";
import type {
  SideAssistant,
  SideChatConfig,
} from "@/features/documents/components/side-chat/model";

/** Сообщение в узкой панели: пузырь вопроса или ответ без хода работы. */
export function SideMessage({
  message,
  assistant,
  config,
}: {
  message: ChatMessage;
  assistant: SideAssistant;
  config: SideChatConfig;
}) {
  if (message.role === "user") {
    return <UserMessageBubble message={message} compact />;
  }
  const searching =
    message.status === "streaming" && message.blocks.length === 0;

  return (
    <article aria-label="Ответ ассистента" className="flex flex-col gap-1.5">
      <header className="flex items-center gap-[7px]">
        <EntityAvatar
          size="xs"
          initial={assistant.preset.initial}
          color={assistant.preset.avatar.color}
          tint={assistant.preset.avatar.tint}
        />
        <span className="text-ui font-semibold">{assistant.preset.name}</span>
        {assistant.note && (
          <span className="text-caption text-subtle-foreground">
            {assistant.note}
          </span>
        )}
      </header>
      {searching ? (
        <p className="text-muted-foreground flex items-center gap-2 text-ui">
          <Spinner className="text-accent" />
          {config.searching}
        </p>
      ) : (
        <AnswerBody message={message} className="text-body" />
      )}
      {message.edits && <FileEdits edits={message.edits} {...config.edits} />}
      <SourceChips message={message} visible={1} />
      {message.status === "done" && (
        <div className="-ml-1.5 flex">
          <CopyButton text={answerPlainText(message)} />
        </div>
      )}
    </article>
  );
}
