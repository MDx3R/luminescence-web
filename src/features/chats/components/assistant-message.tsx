"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Info, RotateCw } from "lucide-react";
import { useState } from "react";

import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { answerPlainText } from "@/features/chats/answer";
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
import { formatClock } from "@/lib/format";
import { toggleInSet } from "@/lib/toggle";

/**
 * Ответ ассистента: шапка, ход ответа, текст со ссылками, источники и
 * действия. Ход ответа раскрывается в самой ленте.
 */
export function AssistantMessageView({
  message,
  defaultInfoOpen,
}: {
  message: AssistantMessage;
  defaultInfoOpen: boolean;
}) {
  const appendToDraft = useChatStore((state) => state.appendToDraft);

  return (
    <article
      aria-label="Ответ ассистента"
      className="-mr-2 -ml-3 flex flex-col gap-2 rounded-card py-1.5 pr-2 pl-3"
    >
      <MessageHeader message={message} />
      <ReasoningBlock message={message} />
      <AnswerBody message={message} />
      {message.edits && <AnswerEdits edits={message.edits} />}
      <SourceChips message={message} />
      {message.status === "done" && (
        <FinishedAnswerFooter
          message={message}
          defaultInfoOpen={defaultInfoOpen}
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
  const name = preset.isDefault ? "Универсальный" : preset.name;

  return (
    <header className="flex items-center gap-2 text-label text-muted-foreground">
      <EntityAvatar
        size="2xs"
        initial={preset.isDefault ? "У" : preset.initial}
        color={preset.isDefault ? "var(--color-accent)" : preset.avatar.color}
        tint={
          preset.isDefault ? "var(--color-accent-tint)" : preset.avatar.tint
        }
      />
      <span className="font-medium text-foreground">{name}</span>
      <Tooltip>
        <TooltipTrigger
          render={<span className="text-subtle-foreground" />}
          tabIndex={0}
        >
          {model.shortName}
        </TooltipTrigger>
        <TooltipContent>
          {auto ? `Режим Auto выбрал ${model.name}` : `Ответила ${model.name}`}
        </TooltipContent>
      </Tooltip>
      {message.status === "streaming" ? (
        <span className="inline-flex items-center gap-1 text-foreground">
          <Spinner className="size-3 text-accent" />
          печатает…
        </span>
      ) : (
        <span className="text-edge">· {formatClock(message.completedAt)}</span>
      )}
    </header>
  );
}

function FinishedAnswerFooter({
  message,
  defaultInfoOpen,
  onAsk,
}: {
  message: FinishedAnswer;
  defaultInfoOpen: boolean;
  onAsk: (question: string) => void;
}) {
  const [infoOpen, setInfoOpen] = useState(defaultInfoOpen);

  return (
    <>
      <div className="-ml-1.5 flex items-center gap-0.5">
        <CopyButton text={answerPlainText(message)} />
        <IconButton size="action" label="Ответить заново">
          <RotateCw />
        </IconButton>
        <IconButton
          size="action"
          label="Сведения о генерации"
          active={infoOpen}
          aria-expanded={infoOpen}
          onClick={() => setInfoOpen(!infoOpen)}
        >
          <Info />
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
