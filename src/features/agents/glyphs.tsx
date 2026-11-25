"use client";

import { useState } from "react";

import { Icon, type IconName, type IconSize } from "@/components/icon";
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

/** Знак набора для глифа агента. Листа в файлах Icons нет. */
const GLYPH_ICON: Record<AgentGlyph, IconName | null> = {
  book: "book",
  shield: "shield-check",
  compass: "compass",
  flask: "flask-conical",
  pen: "pencil",
  chart: "chart-column",
  globe: "globe",
  code: "code",
  lang: "languages",
  target: "target",
  bulb: "lightbulb",
  talk: "chat",
  sigma: "sigma",
  star: "star",
  plan: "calendar",
  team: "agents",
  leaf: null,
  music: "music",
  scale: "scale",
  heart: "heart",
  cap: "graduation-cap",
  rocket: "rocket",
  folder: "folder",
  sparkle: "sparkles",
  law: "scale",
};

function glyphSize(px: number): IconSize {
  if (px <= 12) return "sm";
  if (px <= 16) return "md";
  return "lg";
}

export function GlyphIcon({
  glyph,
  size = 16,
  className,
}: {
  glyph: AgentGlyph;
  size?: number;
  /** Толщину задаёт токен размера, аргумент оставлен у старых вызовов. */
  strokeWidth?: number;
  className?: string;
}) {
  const name = GLYPH_ICON[glyph];
  if (name === null) return null;
  return <Icon name={name} size={glyphSize(size)} className={className} />;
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
        className="rounded-xl shadow-popover! w-[296px] p-2"
      >
        <div
          role="tablist"
          className="bg-separator flex gap-0.5 rounded-lg p-0.5"
        >
          {PICKER_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "text-label h-[26px] flex-1 cursor-pointer rounded-md px-1.5",
                tab === item.id
                  ? "text-foreground bg-surface font-medium shadow-[0_1px_2px_rgb(31_30_29/0.1)]"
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
            className="border-border-strong text-body mt-2 h-9 w-full rounded-md border bg-surface px-2 text-center outline-none"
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
                  "text-muted-foreground flex size-[30px] cursor-pointer items-center justify-center rounded-lg hover:bg-hover",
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

/** Агент пришёл из библиотеки. */
export function LibraryOriginIcon({
  className,
  size,
}: {
  className?: string;
  size?: number;
  strokeWidth?: number;
}) {
  const iconSize: IconSize =
    size !== undefined
      ? glyphSize(size)
      : className?.split(/\s+/).includes("size-3")
        ? "sm"
        : "md";
  return <Icon name="library" size={iconSize} className={className} />;
}
