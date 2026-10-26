"use client";

import { ArrowUp, Mic } from "lucide-react";
import type { ComponentProps } from "react";

import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/utils";

/**
 * Текст сообщения в поле ввода. Enter отправляет, Shift+Enter переносит
 * строку; Enter, подтверждающий ввод через IME, не отправляет.
 */
export function ComposerTextarea({
  onValueChange,
  onSubmit,
  className,
  ...props
}: Omit<ComponentProps<"textarea">, "onChange" | "onKeyDown"> & {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}) {
  return (
    <textarea
      rows={2}
      onChange={(event) => onValueChange(event.target.value)}
      onKeyDown={(event) => {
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
      aria-pressed={recording}
      onClick={onToggle}
      className={cn(recording && "text-recording hover:text-recording")}
    >
      <Mic />
    </IconButton>
  );
}

/** Отправить: тёмная кнопка в конце поля ввода. */
export function SendButton({ size }: { size?: "sm" }) {
  return (
    <IconButton
      type="submit"
      size={size}
      label="Отправить"
      tooltipSide="top"
      className={cn(
        "rounded-lg bg-foreground text-background hover:bg-foreground/85 hover:text-background",
        size === "sm" && "[&_svg]:size-3.5"
      )}
    >
      <ArrowUp className="stroke-[2.2]" />
    </IconButton>
  );
}
