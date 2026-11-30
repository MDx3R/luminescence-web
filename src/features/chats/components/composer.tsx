"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { ToolbarDivider } from "@/components/ui/toolbar-divider";
import { transcribeVoice } from "@/features/chats/api";
import { ComposerBanner } from "@/features/chats/components/composer-banner";
import {
  ComposerTextarea,
  SendButton,
  VoiceInputButton,
  useVoiceDraft,
} from "@/features/chats/components/composer-controls";
import { HashMentionList } from "@/features/chats/components/hash-mentions";
import { ModelMenu } from "@/features/chats/components/model-menu";
import { PresetMenu } from "@/features/chats/components/preset-menu";
import { SourcePicker } from "@/features/chats/components/source-picker";
import { VoiceRecorder } from "@/features/chats/components/voice-recorder";
import {
  draftSegments,
  hashQuery,
  insertMention,
  mentionChoices,
} from "@/features/chats/mentions";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { sourceQueries } from "@/features/sources/api";
import type { Source } from "@/features/sources/model";
import { cn } from "@/lib/utils";

/** id поля ввода: «Что дальше» возвращает в него фокус. */
export const COMPOSER_INPUT_ID = "chat-composer-input";

/** Контейнер поля ввода (общая рамка, баннеры и панель инструментов). */
export function ComposerBox({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-[var(--radius-xl)] border border-line-control bg-surface shadow-hairline",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * Поле ввода: текст, голос, источники ответа, оркестратор и модель.
 * «#» открывает список источников. Enter отправляет, Shift+Enter переносит
 * строку; пока список открыт, Enter вставляет источник.
 */
export function Composer() {
  const draft = useChatStore((state) => state.draft);
  const composerWorker = useChatStore((state) => state.composerWorker);
  const composerEdits = useChatStore((state) => state.composerEdits);
  const setDraft = useChatStore((state) => state.setDraft);
  const appendToDraft = useChatStore((state) => state.appendToDraft);
  const send = useChatStore((state) => state.send);
  const { data: sources } = useSuspenseQuery(sourceQueries.list());
  const voice = useVoiceDraft(transcribeVoice, appendToDraft);
  const [mentioned, setMentioned] = useState<string[]>([]);
  const [hashClosed, setHashClosed] = useState(false);
  const [hashSel, setHashSel] = useState(0);
  // Окна выбора выравниваются по краям поля ввода, а не по своим кнопкам.
  const formRef = useRef<HTMLFormElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);

  const query = hashClosed ? null : hashQuery(draft);
  const rows = query === null ? [] : mentionChoices(sources, query, mentioned);
  const selected = rows.length === 0 ? 0 : Math.min(hashSel, rows.length - 1);
  const segments = draftSegments(draft, mentioned);

  function changeDraft(value: string) {
    setDraft(value);
    setHashClosed(false);
    if (hashQuery(value) === null) setHashSel(0);
  }

  function submit() {
    send();
    setMentioned([]);
    setHashClosed(false);
    setHashSel(0);
  }

  function pick(source: Source) {
    setDraft(insertMention(draft, source.name));
    setMentioned((current) =>
      current.includes(source.name) ? current : [...current, source.name]
    );
    setHashSel(0);
  }

  function onInterceptKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (query === null) return false;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const count = rows.length || 1;
      const next =
        (selected + (event.key === "ArrowDown" ? 1 : count - 1)) % count;
      setHashSel(next);
      return true;
    }
    if ((event.key === "Enter" || event.key === "Tab") && rows[selected]) {
      event.preventDefault();
      pick(rows[selected]);
      return true;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setHashClosed(true);
      return true;
    }
    return false;
  }

  return (
    <div className="shrink-0 pr-8 pb-[18px] pl-6">
      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="relative mx-auto max-w-[720px]"
      >
        {query !== null && (
          <HashMentionList
            query={query}
            sources={rows}
            selected={selected}
            onHover={setHashSel}
            onPick={pick}
          />
        )}
        <ComposerBox>
          {!voice.recording && (
            <ComposerBanner worker={composerWorker} edits={composerEdits} />
          )}
          <label className="block px-4 pt-[11px] pb-[15px]">
            <span className="sr-only">Сообщение агенту</span>
            <div className="relative">
              <div
                ref={mirrorRef}
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-hidden font-sans text-ui break-words whitespace-pre-wrap text-ink"
              >
                {segments.map((segment, index) => (
                  <span
                    key={index}
                    className={cn(
                      segment.mention &&
                        "rounded-[4px] bg-cite-tint text-cite shadow-[0_0_0_1px_var(--cite-tint)]"
                    )}
                  >
                    {segment.text}
                  </span>
                ))}
              </div>
              <ComposerTextarea
                id={COMPOSER_INPUT_ID}
                value={draft}
                onValueChange={changeDraft}
                onSubmit={submit}
                onInterceptKeyDown={onInterceptKeyDown}
                placeholder="Спросите что-нибудь… # — документ или источник"
                onScroll={(event) => {
                  if (mirrorRef.current) {
                    mirrorRef.current.scrollTop = event.currentTarget.scrollTop;
                  }
                }}
                className="relative block min-h-12 p-0 font-sans text-ui leading-[1.5] text-transparent caret-ink placeholder:text-faint"
              />
            </div>
          </label>
          {voice.recording && (
            <VoiceRecorder onCancel={voice.cancel} onDone={voice.finish} />
          )}
          <div className="flex items-center gap-1 px-2 pt-1 pb-2">
            <IconButton
              size="sm"
              label="Прикрепить документ или файл"
              tooltipSide="top"
            >
              <Icon name="paperclip" size="md" />
            </IconButton>
            <SourcePicker anchor={formRef} />
            <div className="flex-1" />
            <PresetMenu anchor={formRef} />
            <ToolbarDivider className="mx-0 h-4" />
            <ModelMenu />
            <VoiceInputButton
              size="sm"
              recording={voice.recording}
              onToggle={voice.toggle}
            />
            <SendButton />
          </div>
        </ComposerBox>
      </form>
    </div>
  );
}
