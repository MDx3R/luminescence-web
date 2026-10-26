"use client";

import { Paperclip } from "lucide-react";
import { useRef, useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { transcribeVoice } from "@/features/chats/api";
import {
  ComposerTextarea,
  SendButton,
  VoiceInputButton,
} from "@/features/chats/components/composer-controls";
import { ModelMenu } from "@/features/chats/components/model-menu";
import { PresetMenu } from "@/features/chats/components/preset-menu";
import { SourcePicker } from "@/features/chats/components/source-picker";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import { useChatStore } from "@/features/chats/store/chat-store-context";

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
          <ComposerTextarea
            id={COMPOSER_INPUT_ID}
            value={draft}
            onValueChange={setDraft}
            onSubmit={send}
            placeholder="Спросите что-нибудь… # — документ или источник"
            className="text-title"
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
          <VoiceInputButton
            recording={recording}
            onToggle={() => {
              if (recording) void finishRecording();
              else setRecording(true);
            }}
          />
          <SendButton />
        </div>
      </form>
    </div>
  );
}
