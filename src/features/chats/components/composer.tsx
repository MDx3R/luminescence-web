"use client";

import { ArrowUp, Mic, Paperclip } from "lucide-react";
import { useRef, useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { transcribeVoice } from "@/features/chats/api";
import { ModelMenu } from "@/features/chats/components/model-menu";
import { PresetMenu } from "@/features/chats/components/preset-menu";
import { SourcePicker } from "@/features/chats/components/source-picker";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { cn } from "@/lib/utils";

/** id поля ввода: «Что дальше» возвращает в него фокус. */
export const COMPOSER_INPUT_ID = "chat-composer-input";

/**
 * Поле ввода: текст, голос, источники ответа, пресет и модель. Enter
 * отправляет, Shift+Enter переносит строку.
 */
export function Composer() {
  const draft = useChatStore((state) => state.draft);
  const setDraft = useChatStore((state) => state.setDraft);
  const appendToDraft = useChatStore((state) => state.appendToDraft);
  const send = useChatStore((state) => state.send);
  const [recording, setRecording] = useState(false);
  // Окна выбора выравниваются по краям поля ввода, а не по своим кнопкам.
  const formRef = useRef<HTMLFormElement>(null);

  async function finishRecording() {
    setRecording(false);
    appendToDraft(await transcribeVoice());
  }

  return (
    <div className="shrink-0 px-6 pb-[18px]">
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="mx-auto max-w-[720px] rounded-xl border border-input bg-surface shadow-composer focus-within:border-accent-border"
      >
        <label className="block px-3.5 pt-2.5 pb-1">
          <span className="sr-only">Сообщение ассистенту</span>
          <textarea
            id={COMPOSER_INPUT_ID}
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              // Enter, подтверждающий ввод через IME, не отправляет.
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send();
              }
            }}
            placeholder="Спросите что-нибудь… # — документ или источник"
            className="w-full resize-none bg-transparent text-title leading-normal outline-none placeholder:text-subtle-foreground"
          />
        </label>
        {recording && (
          <VoiceRecorder
            onCancel={() => setRecording(false)}
            onDone={() => void finishRecording()}
          />
        )}
        <div className="flex items-center gap-1 px-2 pt-1 pb-2">
          <IconButton label="Прикрепить документ или файл" tooltipSide="top">
            <Paperclip />
          </IconButton>
          <SourcePicker anchor={formRef} />
          <div className="flex-1" />
          <PresetMenu anchor={formRef} />
          <ToolbarDivider className="mx-0 h-4" />
          <ModelMenu />
          <IconButton
            label={recording ? "Остановить и вставить текст" : "Голосовой ввод"}
            tooltipSide="top"
            active={recording}
            aria-pressed={recording}
            onClick={() => {
              if (recording) void finishRecording();
              else setRecording(true);
            }}
            className={cn(recording && "text-recording hover:text-recording")}
          >
            <Mic />
          </IconButton>
          <IconButton
            type="submit"
            label="Отправить"
            tooltipSide="top"
            className="rounded-lg bg-foreground text-background hover:bg-foreground/85 hover:text-background"
          >
            <ArrowUp className="stroke-[2.2]" />
          </IconButton>
        </div>
      </form>
    </div>
  );
}
