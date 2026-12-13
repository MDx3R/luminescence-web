"use client";

import type { ReactNode } from "react";

import {
  AGENT_AVATAR_HUES,
  AGENT_HUE_LABELS,
  AGENT_ICON_EMOJIS,
  AGENT_ICON_GLYPHS,
  type AgentAvatarHue,
  type AgentIconGlyphOption,
} from "@/entities/agent/model/avatar";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Icon, type IconName } from "@/shared/ui/icon";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { TextInput } from "@/shared/ui/text-input";
import { Tile } from "@/shared/ui/tile";

export type IconPickerMode = "letter" | "glyph" | "emoji" | "photo";

export type IconPickerModeOption = {
  value: IconPickerMode;
  label: string;
};

export type IconPickerProps = {
  mode?: IconPickerMode;
  modes?: readonly IconPickerModeOption[];
  onModeChange?: (mode: IconPickerMode) => void;
  ariaLabel?: string;
  letter?: string;
  onLetterChange?: (value: string) => void;
  showPreviewTile?: boolean;
  glyphs?: readonly (IconName | AgentIconGlyphOption)[];
  selectedGlyph?: IconName;
  onGlyphSelect?: (glyph: IconName) => void;
  emojis?: readonly string[];
  selectedEmoji?: string;
  onEmojiSelect?: (emoji: string) => void;
  photoSrc?: string;
  onPhotoUpload?: () => void;
  onPhotoRemove?: () => void;
  hues?: readonly AgentAvatarHue[];
  selectedHue?: AgentAvatarHue;
  onHueSelect?: (hue: AgentAvatarHue) => void;
  showHues?: boolean;
  className?: string;
};

const DEFAULT_MODES: readonly IconPickerModeOption[] = [
  { value: "letter", label: "Буква" },
  { value: "glyph", label: "Знак" },
  { value: "emoji", label: "Эмодзи" },
  { value: "photo", label: "Фото" },
];

const HUE_BG_CLASS: Readonly<Record<AgentAvatarHue, string>> = {
  accent: "bg-accent",
  teal: "bg-teal",
  csv: "bg-csv",
  amber: "bg-amber",
  danger: "bg-danger",
  rose: "bg-rose",
  tag: "bg-tag",
  slate: "bg-slate",
};

/** Поповер выбора иконки агента или профиля: буква, знак, эмодзи или фото + палитра оттенков. */
export function IconPicker({
  mode = "letter",
  modes = DEFAULT_MODES,
  onModeChange,
  ariaLabel = "Выбор иконки",
  letter = "",
  onLetterChange,
  showPreviewTile = false,
  glyphs = AGENT_ICON_GLYPHS,
  selectedGlyph,
  onGlyphSelect,
  emojis = AGENT_ICON_EMOJIS,
  selectedEmoji,
  onEmojiSelect,
  photoSrc,
  onPhotoUpload,
  onPhotoRemove,
  hues = AGENT_AVATAR_HUES,
  selectedHue,
  onHueSelect,
  showHues,
  className,
}: IconPickerProps) {
  const shouldShowHues = showHues ?? mode !== "photo";

  let body: ReactNode = null;
  if (mode === "letter") {
    const inputEl = (
      <TextInput
        type="text"
        maxLength={2}
        value={letter}
        aria-label="Буква"
        onChange={
          onLetterChange
            ? (event) => onLetterChange(event.target.value)
            : undefined
        }
        className={cn("uppercase", showPreviewTile && "min-w-0 flex-1")}
      />
    );
    body = showPreviewTile ? (
      <div className="flex items-center gap-[var(--space-2-5)]">
        <Tile size="lg" tone={selectedHue ?? "accent"}>
          {letter || "А"}
        </Tile>
        {inputEl}
      </div>
    ) : (
      inputEl
    );
  } else if (mode === "glyph") {
    body = (
      <div
        role="radiogroup"
        aria-label="Знак"
        className="grid grid-cols-[repeat(8,var(--control-sm))] justify-between gap-y-[var(--space-1)]"
      >
        {glyphs.map((entry) => {
          const name = typeof entry === "string" ? entry : entry.name;
          const label = typeof entry === "string" ? entry : entry.label;
          const isSelected = name === selectedGlyph;
          return (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={label}
              onClick={onGlyphSelect ? () => onGlyphSelect(name) : undefined}
              className={cn(
                "inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-[length:var(--text-icon-md)] leading-none text-muted outline-offset-[var(--focus-ring)] hover:bg-fill hover:text-ink focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent",
                isSelected && "bg-selected text-ink hover:bg-selected"
              )}
            >
              <Icon name={name} size="md" aria-hidden />
            </button>
          );
        })}
      </div>
    );
  } else if (mode === "emoji") {
    body = (
      <div
        role="radiogroup"
        aria-label="Эмодзи"
        className="grid grid-cols-[repeat(8,var(--control-sm))] justify-between gap-y-[var(--space-1)]"
      >
        {emojis.map((emoji) => {
          const isSelected = emoji === selectedEmoji;
          return (
            <button
              key={emoji}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={onEmojiSelect ? () => onEmojiSelect(emoji) : undefined}
              className={cn(
                "inline-flex size-[var(--control-sm)] cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-[length:var(--text-icon-md)] leading-none text-muted outline-offset-[var(--focus-ring)] hover:bg-fill hover:text-ink focus-visible:outline focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-accent",
                isSelected && "bg-selected text-ink hover:bg-selected"
              )}
            >
              {emoji}
            </button>
          );
        })}
      </div>
    );
  } else if (mode === "photo") {
    body = photoSrc ? (
      <div className="flex items-center gap-[var(--space-2-5)] rounded-md px-[var(--space-2)] py-[var(--space-1-5)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- превью локального data/blob URL в пикере */}
        <img
          src={photoSrc}
          alt=""
          className="size-[var(--row-h)] flex-none rounded-card object-cover"
        />
        <Button variant="outline" size="sm" onClick={onPhotoUpload}>
          Заменить
        </Button>
        <Button variant="ghost" size="sm" onClick={onPhotoRemove}>
          Убрать
        </Button>
      </div>
    ) : (
      <button
        type="button"
        onClick={onPhotoUpload}
        className="box-border flex w-full cursor-pointer items-center gap-[var(--space-2-5)] rounded-card border-[length:var(--border-stroke)] border-dashed border-line-control bg-bg p-[var(--space-3)] text-left font-[inherit] text-[length:var(--text-sm)] leading-[normal] text-ink hover:border-accent hover:bg-auto-surface"
      >
        <Icon name="image" size="lg" aria-hidden />
        <span className="flex flex-col gap-[var(--space-0-5)]">
          <span className="text-[length:var(--text-caption)] font-medium text-ink">
            Загрузить фото
          </span>
          <span className="text-[length:var(--text-xs)] text-subtle">
            JPG, PNG
          </span>
        </span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label={ariaLabel}
      className={cn(
        "box-border flex w-[var(--sidebar-w)] flex-col gap-[var(--space-2)] rounded-lg border border-line-strong bg-surface p-[var(--space-1-5)] shadow-pop",
        className
      )}
    >
      <SegmentedControl
        label="Тип иконки"
        options={modes}
        value={mode}
        onValueChange={(value) => onModeChange?.(value)}
      />
      {body}
      {shouldShowHues ? (
        <>
          <hr className="m-0 h-px border-0 bg-line" />
          <div
            role="radiogroup"
            aria-label="Цвет"
            className="flex justify-between px-[var(--space-1)] py-[var(--space-0-5)]"
          >
            {hues.map((hue) => {
              const isSelected = hue === selectedHue;
              return (
                <button
                  key={hue}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={AGENT_HUE_LABELS[hue]}
                  onClick={onHueSelect ? () => onHueSelect(hue) : undefined}
                  className={cn(
                    "size-[var(--tile-18)] cursor-pointer rounded-pill border-0 p-0",
                    HUE_BG_CLASS[hue],
                    isSelected
                      ? "shadow-[0_0_0_var(--focus-ring)_var(--surface),0_0_0_var(--space-1)_var(--ink)]"
                      : "shadow-[inset_0_0_0_1px_var(--line-control)]"
                  )}
                />
              );
            })}
          </div>
        </>
      ) : null}
    </div>
  );
}
