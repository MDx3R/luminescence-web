"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { answerDuration, answerPlainText } from "@/features/chats/answer";
import { orchestratorName } from "@/features/chats/assistant";
import { AnswerBody } from "@/features/chats/components/answer-body";
import { COMPOSER_INPUT_ID } from "@/features/chats/components/composer";
import { CopyButton } from "@/features/chats/components/copy-button";
import { FileEdits } from "@/features/chats/components/file-edits";
import { FollowUps } from "@/features/chats/components/follow-ups";
import { GenerationInfo } from "@/features/chats/components/generation-info";
import { ReasoningBlock } from "@/features/chats/components/reasoning-block";
import { SourceChips } from "@/features/chats/components/source-chips";
import type {
  AssistantMessage,
  FileEdit,
  FinishedAnswer,
} from "@/features/chats/model";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { getModelOption } from "@/features/models/catalog";
import { presetQueries } from "@/features/presets/api";
import { presetOrDefault } from "@/features/presets/model";
import { formatClock, formatWholeSeconds } from "@/lib/format";
import { toggleInSet } from "@/lib/toggle";
import { cn } from "@/lib/utils";

/**
 * Ответ ассистента: шапка, ход ответа, текст со ссылками, источники и
 * действия. Ход ответа раскрывается в самой ленте.
 */
export function AssistantMessageView({
  message,
  reasoningTail,
}: {
  message: AssistantMessage;
  /** Хвост строки рассуждений, когда ход уже длиннее исходных шагов. */
  reasoningTail?: string | null;
}) {
  const appendToDraft = useChatStore((state) => state.appendToDraft);

  return (
    <article
      aria-label="Ответ ассистента"
      className={cn(
        "flex flex-col",
        message.status === "done" && message.awaitingUser ? "gap-3" : "gap-4"
      )}
    >
      <MessageHeader message={message} />
      <ReasoningBlock message={message} tail={reasoningTail} />
      <AnswerBody message={message} />
      {message.edits && <AnswerEdits edits={message.edits} />}
      <SourceChips message={message} />
      {message.status === "done" && !message.awaitingUser && (
        <FinishedAnswerFooter
          message={message}
          onAsk={(question) => {
            appendToDraft(question);
            document.getElementById(COMPOSER_INPUT_ID)?.focus();
          }}
        />
      )}
    </article>
  );
}

/** Изменения файлов в ответе; откат на экране чата меняет только отметку. */
function AnswerEdits({ edits }: { edits: FileEdit[] }) {
  const [reverted, setReverted] = useState<ReadonlySet<string>>(new Set());

  return (
    <FileEdits
      edits={edits}
      reverted={reverted}
      onToggleRevert={(edit) => setReverted((ids) => toggleInSet(ids, edit.id))}
    />
  );
}

function MessageHeader({ message }: { message: AssistantMessage }) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const presetId = useChatStore((state) => state.assistant.presetId);
  const preset = presetOrDefault(presets, presetId);
  const model = getModelOption(message.model);
  const auto = message.modelChoice === "auto";
  const face = message.presentedAs ?? {
    name: orchestratorName(preset),
    initial: preset.initial,
    color: preset.avatar.color,
    tint: preset.avatar.tint,
  };

  return (
    <header className="flex items-center gap-2 text-ui-row text-subtle">
      {face.icon ? (
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[6px]"
          style={{ backgroundColor: face.tint, color: face.color }}
        >
          <Icon name={face.icon} size="sm" className="stroke-[2.4]" />
        </span>
      ) : (
        <EntityAvatar
          size="xs"
          className="rounded-[6px] text-ui-xs"
          initial={face.initial}
          color={face.color}
          tint={face.tint}
        />
      )}
      <span className="font-semibold text-ink">{face.name}</span>
      <Tooltip>
        <TooltipTrigger
          render={<span className="text-subtle" />}
          tabIndex={0}
        >
          {model.shortName}
        </TooltipTrigger>
        <TooltipContent>
          {auto ? `Режим Auto выбрал ${model.name}` : `Ответила ${model.name}`}
        </TooltipContent>
      </Tooltip>
      {message.status === "done" && !message.awaitingUser && (
        <span className="text-subtle">
          · {formatClock(message.completedAt)} ·{" "}
          {formatWholeSeconds(answerDuration(message))}
        </span>
      )}
    </header>
  );
}

function FinishedAnswerFooter({
  message,
  onAsk,
}: {
  message: FinishedAnswer;
  onAsk: (question: string) => void;
}) {
  // Футер появляется только у готового ответа, в том числе сразу после стрима.
  // Сведения остаются закрытыми, пока пользователь сам не нажмёт кнопку.
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <div className="-ml-1.5 flex items-center gap-0.5">
        <CopyButton text={answerPlainText(message)} size="sm" />
        <IconButton size="sm" label="Ответить заново">
          <Icon name="rotate-cw" size="md" />
        </IconButton>
        <IconButton
          size="sm"
          label="Сведения о генерации"
          active={infoOpen}
          aria-expanded={infoOpen}
          onClick={() => setInfoOpen(!infoOpen)}
        >
          <Icon name="info" size="md" />
        </IconButton>
      </div>
      {infoOpen && (
        <GenerationInfo message={message} onClose={() => setInfoOpen(false)} />
      )}
      <FollowUps
        questions={message.followUps}
        savableAs={message.savableAs}
        onAsk={onAsk}
      />
    </>
  );
}
