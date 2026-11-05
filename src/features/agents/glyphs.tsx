import { AGENT_GLYPHS, type AgentGlyph, hueOf } from "@/features/agents/model";
import { cn } from "@/lib/utils";

const GLYPH_PATHS: Record<AgentGlyph, string> = {
  book: "M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z",
  shield: "M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z M9 12l2 2 4-4",
  compass: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M15.5 8.5l-2 5-5 2 2-5z",
  pen: "M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4",
  chart: "M4 20h16 M7 16v-5 M12 16V7 M17 16v-8",
  target:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 11.6v.8",
  talk: "M12 4c4.7 0 8 2.7 8 6s-3.3 6-8 6c-.9 0-1.8-.1-2.6-.3L5 18l1-3.4C4.7 13.5 4 11.8 4 10c0-3.3 3.3-6 8-6z M9 10h6",
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14z M6.5 11.5v4c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4 M21.5 9.5v5",
  lang: "M4 5h9 M8.5 3v2 M6 5c.6 3 2.5 5.5 5 7 M11 5c-.6 3-2.6 5.6-6 7.5 M13 21l4-9 4 9 M14.5 18h5",
  globe:
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9s1.1-6.5 3.5-9z",
  bulb: "M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  sparkle:
    "M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z M18.5 16v4 M16.5 18h4",
  code: "M8 8l-4 4 4 4 M16 8l4 4-4 4 M13.5 5l-3 14",
  law: "M12 4v16 M8 20h8 M5 8h14 M5 8l-2.5 6a2.5 2.5 0 0 0 5 0z M19 8l-2.5 6a2.5 2.5 0 0 0 5 0z",
  star: "M12 3.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8-4.2-4.1 5.9-.9z",
  rocket:
    "M14.5 4.5c2.5-1 5-1 5-1s0 2.5-1 5L13 14l-3-3z M10 11l-3.5.5L4 14l3.5.5 M13 14l-.5 3.5L10 20l-.5-3.5 M15.5 8.5h.01",
};

export function GlyphIcon({
  glyph,
  size = 16,
  strokeWidth = 1.7,
}: {
  glyph: AgentGlyph;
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
    >
      <path d={GLYPH_PATHS[glyph]} />
    </svg>
  );
}

const MARK_SIZE = {
  sm: "size-[18px] rounded-[5px]",
  md: "size-[22px] rounded-md",
  lg: "size-[52px] rounded-[14px] text-[22px]",
} as const;

const ICON_SIZE = { sm: 12, md: 14, lg: 26 } as const;

/** Плитка агента: знак на цветной подложке. */
export function AgentMark({
  glyph,
  hue,
  size = "md",
  label,
}: {
  glyph: AgentGlyph;
  hue: number;
  size?: keyof typeof MARK_SIZE;
  label?: string;
}) {
  const palette = hueOf(hue);
  return (
    <span
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        MARK_SIZE[size]
      )}
      style={{ backgroundColor: palette.tint, color: palette.color }}
    >
      <GlyphIcon glyph={glyph} size={ICON_SIZE[size]} />
    </span>
  );
}

export const GLYPH_OPTIONS = (
  Object.keys(AGENT_GLYPHS) as (keyof typeof AGENT_GLYPHS)[]
).map((glyph) => ({ glyph, label: AGENT_GLYPHS[glyph] }));
