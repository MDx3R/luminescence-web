"use client";

import { Check, Copy, Info, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { answerDuration, answerPlainText } from "@/features/chats/answer";
import { AnswerBody } from "@/features/chats/components/answer-body";
import { COMPOSER_INPUT_ID } from "@/features/chats/components/composer";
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
import { formatClock, formatWholeSeconds } from "@/lib/format";
import { toggleInSet } from "@/lib/toggle";
import { cn } from "@/lib/utils";

/**
 * Ответ ассистента: шапка, ход ответа, текст со ссылками, источники и
 * действия. Ответ, открытый на карте запроса, отмечен полосой слева.
 */
export function AssistantMessageView({
  message,
  defaultInfoOpen,
}: {
  message: AssistantMessage;
  defaultInfoOpen: boolean;
}) {
  const onMap = useChatStore(
    (state) =>
      state.panelOpen &&
      state.panelTab === "map" &&
      state.mapMessageId === message.id
  );
  const setMapMessage = useChatStore((state) => state.setMapMessage);
  const showOnMap = useChatStore((state) => state.showOnMap);
  const appendToDraft = useChatStore((state) => state.appendToDraft);

  return (
    <article
      aria-label="Ответ ассистента"
      className={cn(
        "-mr-2 -ml-3 flex flex-col gap-2 rounded-card py-1.5 pr-2 pl-3",
        onMap && "shadow-[inset_2px_0_0_var(--color-accent)]"
      )}
    >
      <MessageHeader message={message} />
      <ReasoningBlock
        message={message}
        onToggle={() => setMapMessage(message.id)}
      />
      <AnswerBody
        message={message}
        onCitationClick={() => showOnMap(message.id)}
      />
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
  const model = getModelOption(message.model);
  const auto = message.modelChoice === "auto";

  return (
    <header className="flex items-center gap-2 text-label text-muted-foreground">
      <span
        aria-hidden
        className="inline-flex size-5 items-center justify-center rounded-md bg-accent-soft"
      >
        <span className="size-2 rounded-full bg-accent" />
      </span>
      <span className="font-semibold text-foreground">Ассистент</span>
      <Tooltip>
        <TooltipTrigger
          render={<span />}
          tabIndex={0}
          className="rounded bg-separator px-1.5 py-px font-mono text-caption"
        >
          {auto ? `Auto · ${model.shortName}` : model.shortName}
        </TooltipTrigger>
        <TooltipContent>
          {auto ? `Режим Auto выбрал ${model.name}` : `Ответила ${model.name}`}
        </TooltipContent>
      </Tooltip>
      {message.status === "streaming" ? (
        <span className="animate-pulse-soft text-meta text-accent">
          печатает…
        </span>
      ) : (
        <span className="text-meta text-subtle-foreground">
          {formatClock(message.completedAt)} ·{" "}
          {formatWholeSeconds(answerDuration(message))}
        </span>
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

/** Сколько держится отметка «Скопировано». */
const COPIED_MS = 1500;

/** Копирует ответ и коротко показывает, получилось ли. */
function CopyButton({ text }: { text: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), COPIED_MS);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <IconButton
      size="action"
      label={
        result === "copied"
          ? "Скопировано"
          : result === "failed"
            ? "Не удалось скопировать"
            : "Копировать"
      }
      onClick={() => void copy()}
    >
      {result === "copied" ? <Check className="text-success" /> : <Copy />}
    </IconButton>
  );
}
