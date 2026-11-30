"use client";

import { type ComponentProps, type KeyboardEvent, useState } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

/**
 * Текст сообщения в поле ввода. Enter отправляет, Shift+Enter переносит
 * строку; Enter, подтверждающий ввод через IME, не отправляет.
 */
export function ComposerTextarea({
  onValueChange,
  onSubmit,
  onInterceptKeyDown,
  className,
  ...props
}: Omit<ComponentProps<"textarea">, "onChange" | "onKeyDown"> & {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  /** true — клавиша обработана, Enter не отправляет сообщение. */
  onInterceptKeyDown?: (event: KeyboardEvent<HTMLTextAreaElement>) => boolean;
}) {
  return (
    <textarea
      rows={2}
      onChange={(event) => onValueChange(event.target.value)}
      onKeyDown={(event) => {
        if (onInterceptKeyDown?.(event)) return;
        if (
          event.key === "Enter" &&
          !event.shiftKey &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault();
          onSubmit();
        }
      }}
      className={cn(
        "block min-h-12 w-full resize-none bg-transparent p-0 leading-[1.5] outline-none placeholder:text-faint",
        className
      )}
      {...props}
    />
  );
}

/**
 * Запись голоса в поле ввода: finish расшифровывает запись и передаёт
 * текст в onText, cancel её отбрасывает.
 */
export function useVoiceDraft(
  transcribe: () => Promise<string>,
  onText: (text: string) => void
) {
  const [recording, setRecording] = useState(false);

  async function finish() {
    setRecording(false);
    onText(await transcribe());
  }

  return {
    recording,
    toggle: () => (recording ? void finish() : setRecording(true)),
    finish: () => void finish(),
    cancel: () => setRecording(false),
  };
}

/** Голосовой ввод: первое нажатие начинает запись, второе вставляет текст. */
export function VoiceInputButton({
  recording,
  onToggle,
  size,
}: {
  recording: boolean;
  onToggle: () => void;
  size?: "sm";
}) {
  return (
    <IconButton
      size={size}
      label={recording ? "Остановить и вставить текст" : "Голосовой ввод"}
      tooltipSide="top"
      active={recording}
      onClick={onToggle}
      className={cn(recording && "text-danger hover:text-danger")}
    >
      <Icon name="mic" size="md" />
    </IconButton>
  );
}

/** Отправить: круглая кнопка 30×30 в конце поля ввода. */
export function SendButton({ size }: { size?: "sm" }) {
  return (
    <IconButton
      type="submit"
      size={size}
      label="Отправить"
      tooltipSide="top"
      className={cn(
        "bg-ink text-on-ink hover:bg-ink/85 hover:text-on-ink",
        size === "sm" ? "[&_svg]:size-3.5" : "rounded-full"
      )}
    >
      {size === "sm" ? (
        <Icon name="send" size="md" />
      ) : (
        <Icon name="send" size="md" />
      )}
    </IconButton>
  );
}
