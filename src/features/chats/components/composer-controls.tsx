"use client";

import { ArrowUp, Mic } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useState } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { HomeSendIcon } from "@/features/home/components/home-icons";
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
        "w-full resize-none bg-transparent leading-normal outline-none placeholder:text-subtle-foreground",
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
      className={cn(recording && "text-recording hover:text-recording")}
    >
      <Mic />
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
        "bg-foreground text-background hover:bg-foreground/85 hover:text-background",
        size === "sm" ? "[&_svg]:size-3.5" : "rounded-full"
      )}
    >
      {size === "sm" ? (
        <ArrowUp className="stroke-[2.2]" />
      ) : (
        <HomeSendIcon className="size-4" />
      )}
    </IconButton>
  );
}
