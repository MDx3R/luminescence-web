"use client";

import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  AGENT_EMOJIS,
  AGENT_GLYPHS,
  AGENT_HUES,
  type AgentGlyph,
  type AgentMarkKind,
  hueOf,
} from "@/features/agents/model";
import { cn } from "@/lib/utils";

const GLYPH_PATHS: Record<AgentGlyph, string> = {
  book: "M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  shield: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z M9 12l2 2 4-4",
  compass: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  flask:
    "M9.5 3h5 M10.5 3v6L5.3 18a2 2 0 0 0 1.7 3h10a2 2 0 0 0 1.7-3l-5.2-9V3 M7.5 15h9",
  pen: "M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4",
  chart: "M4 20h16 M7 16v-5 M12 16V7 M17 16v-8",
  globe:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9s1.1-6.5 3.5-9z",
  code: "M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 5l-3 14",
  lang: "M4 5h9 M8.5 3v2 M6 5c.6 3 2.5 5.5 5 7 M11 5c-.6 3-2.6 5.6-6 7.5 M13 21l4-9 4 9 M14.5 18h5",
  target:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 11.6v.8",
  bulb: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  talk: "M12 4c4.7 0 8 2.7 8 6s-3.3 6-8 6c-.9 0-1.8-.1-2.6-.3L5 18l1-3.4C4.7 13.5 4 11.8 4 10c0-3.3 3.3-6 8-6z M9 10h6",
  sigma: "M17 5H7l5 7-5 7h10",
  star: "M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z",
  plan: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z M4 10h16 M8 3.5V7 M16 3.5V7",
  team: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6z M3.5 19a5.5 5.5 0 0 1 11 0 M16 11a2.5 2.5 0 1 0 0-5 M17.5 14.5A4.5 4.5 0 0 1 20.5 19",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15 M5 19l7-7",
  music:
    "M9 18V6l10-2v12 M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z M19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0z",
  scale:
    "M12 4v16 M8 20h8 M5 8h14 M5 8l-2.5 6a2.5 2.5 0 0 0 5 0z M19 8l-2.5 6a2.5 2.5 0 0 0 5 0z",
  heart:
    "M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.5c0 5.5-7.5 10-7.5 10z",
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14z M6.5 11.5v4c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4 M21.5 9.5v5",
  rocket:
    "M14.5 4.5c2.5-1 5-1 5-1s0 2.5-1 5L13 14l-3-3z M10 11l-3.5.5L4 14l3.5.5 M13 14l-.5 3.5L10 20l-.5-3.5 M15.5 8.5h.01",
  folder:
    "M3.5 7.5A2.5 2.5 0 0 1 6 5h3.2a2 2 0 0 1 1.5.7l1.3 1.5h6A2.5 2.5 0 0 1 20.5 9.7v7.8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5z",
  sparkle:
    "M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z M18.5 16v4 M16.5 18h4",
  law: "M12 4v16 M8 20h8 M5 8h14 M5 8l-2.5 6a2.5 2.5 0 0 0 5 0z M19 8l-2.5 6a2.5 2.5 0 0 0 5 0z",
};

export function GlyphIcon({
  glyph,
  size = 16,
  strokeWidth = 1.7,
  className,
}: {
  glyph: AgentGlyph;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      <path d={GLYPH_PATHS[glyph]} />
    </svg>
  );
}

const MARK_SIZE = {
  sm: "size-[18px] rounded-[5px] text-[10px]",
  md: "size-[22px] rounded-md text-[11px]",
  lg: "size-[52px] rounded-[14px] text-[22px]",
} as const;

const ICON_SIZE = { sm: 12, md: 14, lg: 26 } as const;
const MARK_STROKE = { sm: 2.4, md: 1.7, lg: 1.6 } as const;

/** Кольцо выбранного цвета: белый зазор 2px и тёмная обводка 4px. */
export const HUE_RING =
  "shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-foreground)]";
export const HUE_REST = "shadow-[inset_0_0_0_1px_rgb(31_30_29/0.08)]";

export type AgentMarkProps = {
  glyph: AgentGlyph;
  hue: number;
  size?: keyof typeof MARK_SIZE;
  label?: string;
  mark?: AgentMarkKind;
  letters?: string;
  emoji?: string;
};

/** Плитка агента: знак, буква или эмодзи на цветной подложке. */
export function AgentMark({
  glyph,
  hue,
  size = "md",
  label,
  mark = "glyph",
  letters,
  emoji,
}: AgentMarkProps) {
  const palette = hueOf(hue);
  const letter = (letters ?? "").slice(0, 2);
  return (
    <span
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold tracking-[-0.01em]",
        MARK_SIZE[size]
      )}
      style={{ backgroundColor: palette.tint, color: palette.color }}
    >
      {mark === "letter" && letter ? (
        letter
      ) : mark === "emoji" && emoji ? (
        <span className="leading-none">{emoji}</span>
      ) : (
        <GlyphIcon
          glyph={glyph}
          size={ICON_SIZE[size]}
          strokeWidth={MARK_STROKE[size]}
        />
      )}
    </span>
  );
}

export const GLYPH_OPTIONS = (
  Object.keys(AGENT_GLYPHS) as (keyof typeof AGENT_GLYPHS)[]
).map((glyph) => ({ glyph, label: AGENT_GLYPHS[glyph] }));

const PICKER_TABS = [
  { id: "letter", label: "Буква" },
  { id: "glyph", label: "Знак" },
  { id: "emoji", label: "Эмодзи" },
] as const;

type PickerTab = (typeof PICKER_TABS)[number]["id"];

export type IconChoice = {
  glyph: AgentGlyph;
  hue: number;
  mark: AgentMarkKind;
  letters: string;
  emoji: string;
};

/** Общий выбор иконки: буква, знак или эмодзи и восемь цветов. */
export function IconPicker({
  value,
  onChange,
  size = "lg",
}: {
  value: IconChoice;
  onChange: (next: IconChoice) => void;
  size?: keyof typeof MARK_SIZE;
}) {
  const [tab, setTab] = useState<PickerTab>(
    value.mark === "letter"
      ? "letter"
      : value.mark === "emoji"
        ? "emoji"
        : "glyph"
  );
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Сменить иконку"
        className="cursor-pointer rounded-[14px]"
      >
        <AgentMark {...value} size={size} />
      </PopoverTrigger>
      <PopoverContent
        aria-label="Иконка"
        className="w-[296px] rounded-xl p-2 shadow-popover!"
      >
        <div
          role="tablist"
          className="flex gap-0.5 rounded-lg bg-separator p-0.5"
        >
          {PICKER_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "h-[26px] flex-1 cursor-pointer rounded-md px-1.5 text-label",
                tab === item.id
                  ? "bg-surface font-medium text-foreground shadow-[0_1px_2px_rgb(31_30_29/0.1)]"
                  : "text-muted-foreground"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        {tab === "letter" && (
          <input
            aria-label="Одна или две буквы"
            maxLength={2}
            value={value.letters}
            onChange={(event) =>
              onChange({
                ...value,
                mark: "letter",
                letters: event.target.value.slice(0, 2),
              })
            }
            className="mt-2 h-9 w-full rounded-md border border-border-strong bg-surface px-2 text-center text-body outline-none"
          />
        )}
        {tab === "glyph" && (
          <div
            role="radiogroup"
            aria-label="Знак"
            className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
          >
            {GLYPH_OPTIONS.map((option) => (
              <button
                key={option.glyph}
                type="button"
                role="radio"
                aria-label={option.label}
                title={option.label}
                aria-checked={
                  value.mark === "glyph" && option.glyph === value.glyph
                }
                onClick={() =>
                  onChange({ ...value, mark: "glyph", glyph: option.glyph })
                }
                className={cn(
                  "flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-muted-foreground hover:bg-hover",
                  value.mark === "glyph" &&
                    option.glyph === value.glyph &&
                    "bg-active text-foreground"
                )}
              >
                <GlyphIcon glyph={option.glyph} size={18} strokeWidth={1.75} />
              </button>
            ))}
          </div>
        )}
        {tab === "emoji" && (
          <div
            role="radiogroup"
            aria-label="Эмодзи"
            className="mt-2 grid grid-cols-[repeat(8,30px)] justify-between gap-y-1"
          >
            {AGENT_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                role="radio"
                aria-label={emoji}
                aria-checked={value.mark === "emoji" && value.emoji === emoji}
                onClick={() => onChange({ ...value, mark: "emoji", emoji })}
                className={cn(
                  "flex size-[30px] cursor-pointer items-center justify-center rounded-lg text-[16px] hover:bg-hover",
                  value.mark === "emoji" && value.emoji === emoji && "bg-active"
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        <div aria-hidden className="my-2 h-px w-full shrink-0 bg-hover" />
        <div
          role="radiogroup"
          aria-label="Цвет"
          className="flex items-center justify-between px-1 py-0.5"
        >
          {AGENT_HUES.map((hue, index) => (
            <button
              key={hue.label}
              type="button"
              role="radio"
              aria-label={hue.label}
              aria-checked={value.hue === index}
              onClick={() => onChange({ ...value, hue: index })}
              className={cn(
                "size-[18px] cursor-pointer rounded-full",
                value.hue === index ? HUE_RING : HUE_REST
              )}
              style={{ backgroundColor: hue.color }}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Четыре квадрата и плюс: агент пришёл из библиотеки. */
export function LibraryOriginIcon({
  className,
  size,
  strokeWidth = 2.6,
}: {
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <path d="M17 14v6M14 17h6" />
    </svg>
  );
}
