"use client";

import { ArrowUp, Mic, Paperclip } from "lucide-react";
import { type RefObject, useRef, useState } from "react";

import { LayersIcon } from "@/components/icons";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import {
  Menu,
  MenuCaption,
  MenuContent,
  MenuTrigger,
} from "@/components/ui/menu";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { transcribeVoice } from "@/features/chats/api";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import type {
  SideAssistant,
  SideChatConfig,
} from "@/features/documents/components/side-chat/model";
import { selectChatSettings } from "@/features/documents/store/document-store";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { PresetRadioItems } from "@/features/presets/components/preset-radio-items";
import {
  SourcePickerPopup,
  useSelectionSummary,
} from "@/features/sources/components/source-picker";
import { cn } from "@/lib/utils";

/** Поле ввода панели: короче, чем в чате, без выбора модели. */
export function SideComposer({
  assistant,
  config,
  hasChat,
}: {
  assistant: SideAssistant;
  config: SideChatConfig;
  /** Открыт чат или панель начнёт новый. */
  hasChat: boolean;
}) {
  const sendToChat = useDocumentStore((state) => state.sendToChat);
  const [draft, setDraft] = useState("");
  const [recording, setRecording] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  function send() {
    const text = draft.trim();
    if (!text) return;
    sendToChat(text);
    setDraft("");
  }

  async function finishRecording() {
    setRecording(false);
    const heard = await transcribeVoice();
    setDraft((current) => `${current} ${heard}`.trim());
  }

  return (
    <div className="shrink-0 px-3 pb-3.5">
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
        className="rounded-xl border border-input bg-surface shadow-composer focus-within:border-accent-border"
      >
        <label className="block px-3 pt-[9px] pb-0.5">
          <span className="sr-only">Сообщение в чат</span>
          <textarea
            rows={2}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                send();
              }
            }}
            placeholder={
              hasChat ? config.placeholder.chat : config.placeholder.newChat
            }
            className="w-full resize-none bg-transparent leading-normal outline-none placeholder:text-subtle-foreground"
          />
        </label>
        {recording && (
          <VoiceRecorder
            onCancel={() => setRecording(false)}
            onDone={() => void finishRecording()}
          />
        )}
        <div className="flex items-center gap-0.5 px-1.5 pt-0.5 pb-1.5">
          <IconButton
            size="sm"
            label="Прикрепить документ папки или файл"
            tooltipSide="top"
          >
            <Paperclip />
          </IconButton>
          <SideSourcePicker config={config} anchor={formRef} />
          <div className="flex-1" />
          <SideAssistantMenu assistant={assistant} anchor={formRef} />
          <IconButton
            size="sm"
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
            size="sm"
            label="Отправить"
            tooltipSide="top"
            className="rounded-lg bg-foreground text-background hover:bg-foreground/85 hover:text-background [&_svg]:size-3.5"
          >
            <ArrowUp className="stroke-[2.2]" />
          </IconButton>
        </div>
      </form>
    </div>
  );
}

/** Источники чата сверх того, что уже в контексте панели. */
function SideSourcePicker({
  config,
  anchor,
}: {
  config: SideChatConfig;
  anchor: RefObject<HTMLElement | null>;
}) {
  const selection = useDocumentStore(
    (state) => selectChatSettings(state).sources
  );
  const setMode = useDocumentStore((state) => state.setChatSourceMode);
  const toggle = useDocumentStore((state) => state.toggleChatSource);
  const clear = useDocumentStore((state) => state.clearChatSources);
  const summary = useSelectionSummary(selection);
  const added = selection.mode !== "library";

  return (
    <Popover>
      <ComposerChip
        render={<PopoverTrigger />}
        aria-label={config.sources.tooltip}
        tooltip={config.sources.tooltip}
        className={cn(
          "px-[7px]",
          added && summary.empty ? "text-caution" : "text-muted-foreground"
        )}
      >
        <LayersIcon className="size-3.5 text-source" />
        <span className="max-w-[120px] truncate">
          {added
            ? `${config.sources.label} + ${summary.label}`
            : config.sources.label}
        </span>
      </ComposerChip>
      <SourcePickerPopup
        anchor={anchor}
        side="top"
        title="Источники чата"
        subtitle="для всех сообщений чата"
        notice={
          <p className="border-b border-separator px-3 py-2 text-meta text-muted-foreground">
            {config.sources.notice}
          </p>
        }
        selection={selection}
        onModeChange={setMode}
        onToggle={toggle}
        onClear={clear}
      />
    </Popover>
  );
}

/** Ассистент открытого чата; выбор действует только в этом чате. */
function SideAssistantMenu({
  assistant,
  anchor,
}: {
  assistant: SideAssistant;
  anchor: RefObject<HTMLElement | null>;
}) {
  const setChatPreset = useDocumentStore((state) => state.setChatPreset);
  const label = assistant.note
    ? `${assistant.note} «${assistant.preset.name}»`
    : `Ассистент чата «${assistant.preset.name}»`;

  return (
    <Menu>
      <ComposerChip
        render={<MenuTrigger />}
        aria-label={label}
        tooltip={label}
        className="max-w-[236px] gap-1.5 pr-[7px] pl-[5px] text-foreground"
      >
        <EntityAvatar
          size="2xs"
          initial={assistant.preset.initial}
          color={assistant.preset.avatar.color}
          tint={assistant.preset.avatar.tint}
        />
        <span className="truncate">{assistant.preset.name}</span>
      </ComposerChip>
      <MenuContent
        anchor={anchor}
        side="top"
        align="end"
        aria-label="Ассистент чата"
        className="w-80"
      >
        <MenuCaption>Ассистент этого чата</MenuCaption>
        <PresetRadioItems
          value={assistant.preset.id}
          onSelect={(preset) => setChatPreset(preset.id)}
        />
      </MenuContent>
    </Menu>
  );
}
