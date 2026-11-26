import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const tileVariants = cva(
  "flex shrink-0 items-center justify-center leading-none font-semibold",
  {
    variants: {
      size: {
        18: "size-[var(--icon-lg)] rounded-[var(--radius-check)] text-ui-xs [&_svg]:size-[var(--icon-sm)]",
        20: "size-[var(--status)] rounded-sm text-[11px] [&_svg]:size-[var(--icon-sm)]",
        22: "size-[22px] rounded-sm text-[11px] [&_svg]:size-[var(--icon-md)]",
        24: "size-6 rounded-[7px] text-[11px] [&_svg]:size-[var(--icon-md)]",
        32: "size-[var(--control-md)] rounded-[9px] text-[14px] [&_svg]:size-[var(--icon-lg)]",
        36: "size-[var(--row-h)] rounded-[10px] text-[15px] [&_svg]:size-[var(--icon-lg)]",
        52: "size-[52px] rounded-[var(--radius-xl)] text-[22px] [&_svg]:size-[26px]",
      },
      ext: {
        true: "tracking-[0.02em]",
        false: "",
      },
    },
    compoundVariants: [
      { size: 18, ext: true, className: "text-[8.5px]" },
      { size: 20, ext: true, className: "text-[8.5px]" },
      { size: 22, ext: true, className: "text-[8.5px]" },
      { size: 24, ext: true, className: "text-[8.5px]" },
      { size: 32, ext: true, className: "text-[11px]" },
      { size: 36, ext: true, className: "text-[14px]" },
      { size: 52, ext: true, className: "text-[22px] tracking-normal" },
    ],
    defaultVariants: { size: 24, ext: false },
  }
);

export type TileSize = NonNullable<VariantProps<typeof tileVariants>["size"]>;

type TileProps = VariantProps<typeof tileVariants> & {
  color: string;
  tint: string;
  /** Скругляет 20px плитку как на схеме свитчера (5px вместо 6px). */
  radius?: "check";
  /** Точка непрочитанного поверх плитки (как в Tile/preview.html). */
  unread?: boolean;
  className?: string;
  children: ReactNode;
};

/** Квадратная плитка агента, папки или типа источника по шкале 18–52px. */
function Tile({
  size,
  ext,
  color,
  tint,
  radius,
  unread = false,
  className,
  children,
}: TileProps) {
  const tile = (
    <span
      aria-hidden
      className={cn(
        tileVariants({ size, ext }),
        "leading-none",
        radius === "check" && "rounded-[var(--radius-check)]",
        className
      )}
      style={{ color, backgroundColor: tint }}
    >
      {children}
    </span>
  );

  if (!unread) return tile;

  return (
    <span className="relative inline-flex">
      {tile}
      <span
        aria-hidden
        className="absolute -top-[3px] -right-[3px] size-[7px] rounded-full bg-wait shadow-[0_0_0_2px_var(--bg)]"
      />
    </span>
  );
}

export { Tile, tileVariants };
