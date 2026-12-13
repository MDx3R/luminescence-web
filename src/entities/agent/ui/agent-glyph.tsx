import {
  agentHueToTileTone,
  type AgentIcon,
} from "@/entities/agent/model/avatar";
import { cn } from "@/shared/lib/utils";
import { Tile, type TileSize } from "@/shared/ui/tile";

export type AgentGlyphProps = {
  icon: AgentIcon;
  size?: TileSize;
  className?: string;
};

/** Рендерит иконку агента (буква, знак, эмодзи или фото) через системный Tile. */
export function AgentGlyph({ icon, size = "lg", className }: AgentGlyphProps) {
  if (icon.kind === "photo") {
    return (
      <Tile size={size} className={className}>
        {/* eslint-disable-next-line @next/next/no-img-element -- аватар агента из пользовательской загрузки */}
        <img src={icon.src} alt="" className="size-full object-cover" />
      </Tile>
    );
  }

  const tone = agentHueToTileTone(icon.hue);

  if (icon.kind === "glyph") {
    return (
      <Tile size={size} tone={tone} icon={icon.glyph} className={className} />
    );
  }

  if (icon.kind === "emoji") {
    return (
      <Tile size={size} tone={tone} emoji={icon.emoji} className={className} />
    );
  }

  return (
    <Tile size={size} tone={tone} className={className}>
      {icon.letter}
    </Tile>
  );
}

export type AgentScopeBadgeProps = {
  label?: string;
  className?: string;
};

/** Компактная метка «Общий» для подключённого к папке глобального агента (только чтение). */
export function AgentScopeBadge({
  label = "Общий",
  className,
}: AgentScopeBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[var(--status)] shrink-0 items-center rounded-pill bg-fill px-[var(--space-2)] text-[length:var(--text-xs)] leading-none font-medium whitespace-nowrap text-muted",
        className
      )}
    >
      {label}
    </span>
  );
}
