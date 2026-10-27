"use client";

import { Paperclip } from "lucide-react";
import { useRef } from "react";

import { IconButton } from "@/components/ui/icon-button";
import {
  ComposerTextarea,
  SendButton,
  VoiceInputButton,
  useVoiceDraft,
} from "@/features/chats/components/composer-controls";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import { transcribeRunVoice } from "@/features/runs/api";
import { AgentsTray } from "@/features/runs/components/agents-tray";
import { OrchestratorModelMenu } from "@/features/runs/components/orchestrator-model-menu";
import { stepAgent } from "@/features/runs/context";
import { activeStepIds, findWaiting } from "@/features/runs/status";
import type { RunStoreState } from "@/features/runs/store/run-store";
import { useRunStore } from "@/features/runs/store/run-store-context";

/** Подсказка в пустом поле: что будет с сообщением сейчас. */
function placeholderOf({
  context,
  run,
  historyStepId,
}: Pick<RunStoreState, "context" | "run" | "historyStepId">): string {
  if (run.stopped) {
    return "Выполнение остановлено. Напишите оркестратору, чтобы продолжить…";
  }
  if (run.paused) return "Пауза. Оркестратор ответит на вопросы, агенты ждут…";
  const active = activeStepIds(run);
  if (historyStepId && active.includes(historyStepId)) {
    return `Сообщение оркестратору · передаст указание агенту «${stepAgent(context, historyStepId).name}»`;
  }
  // Граф дальше не идёт и ничего не ждёт: продолжить может только сообщение.
  return active.length > 0 || findWaiting(run)
    ? "Сообщение оркестратору… агенты продолжат работу · @ — обратиться к агенту"
    : "Напишите оркестратору, чтобы продолжить: доработать, повторить этап, вызвать другого агента…";
}

/**
 * Поле ввода чата запуска: сообщение всегда уходит оркестратору, он
 * передаёт указания агентам. Над полем — агенты этого запуска.
 */
export function RunComposer() {
  const chatId = useRunStore((state) => state.context.chat.chatId);
  const draft = useRunStore((state) => state.draft);
  const placeholder = useRunStore(placeholderOf);
  const setDraft = useRunStore((state) => state.setDraft);
  const appendToDraft = useRunStore((state) => state.appendToDraft);
  const send = useRunStore((state) => state.send);
  const voice = useVoiceDraft(() => transcribeRunVoice(chatId), appendToDraft);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  return (
    <div className="shrink-0 px-6 pb-[18px]">
      <div className="mx-auto max-w-[740px]">
        <AgentsTray />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
          className="rounded-xl border border-input bg-surface shadow-composer focus-within:border-accent-border"
        >
          <label className="block px-3.5 pt-2.5 pb-1">
            <span className="sr-only">Сообщение оркестратору</span>
            <ComposerTextarea
              ref={inputRef}
              value={draft}
              onValueChange={setDraft}
              onSubmit={send}
              placeholder={placeholder}
              className="text-title"
            />
          </label>
          {voice.recording && (
            <VoiceRecorder onCancel={voice.cancel} onDone={voice.finish} />
          )}
          <div className="flex items-center gap-1 px-2 pb-2">
            <IconButton size="sm" label="Прикрепить файл" tooltipSide="top">
              <Paperclip />
            </IconButton>
            <IconButton
              size="sm"
              label="Обратиться к агенту · оркестратор передаст ему сообщение"
              tooltipSide="top"
              onClick={() => {
                appendToDraft("@");
                inputRef.current?.focus();
              }}
              className="text-heading font-medium"
            >
              @
            </IconButton>
            <span className="pl-1 text-meta text-subtle-foreground">
              Оркестратор
            </span>
            <span className="flex-1" />
            <OrchestratorModelMenu />
            <VoiceInputButton
              recording={voice.recording}
              onToggle={voice.toggle}
            />
            <SendButton />
          </div>
        </form>
      </div>
    </div>
  );
}
