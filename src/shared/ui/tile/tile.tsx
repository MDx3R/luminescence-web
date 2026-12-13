import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

import { cn } from "@/shared/lib/utils";
import { Icon, type IconName, type IconSize } from "@/shared/ui/icon";

const tileVariants = cva(
  "flex shrink-0 items-center justify-center overflow-hidden border-0 p-0 font-[inherit] leading-none font-semibold",
  {
    variants: {
      size: {
        xs: "size-[var(--tile-18)] rounded-[var(--radius-check)] text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-sm)]",
        sm: "size-[var(--status)] rounded-sm text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-sm)]",
        md: "size-[var(--tile-24)] rounded-sm text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-md)]",
        lg: "size-[var(--row-h)] rounded-card text-mono leading-none font-semibold [&_svg]:size-[var(--icon-lg)]",
        xl: "size-[var(--tile-52)] rounded-xl text-[length:var(--text-xl)] [&_svg]:size-[var(--icon-xl)]",
        18: "size-[var(--tile-18)] rounded-[var(--radius-check)] text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-sm)]",
        20: "size-[var(--status)] rounded-sm text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-sm)]",
        22: "size-[22px] rounded-sm text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-md)]",
        24: "size-[var(--tile-24)] rounded-sm text-[length:var(--text-tile-sm)] [&_svg]:size-[var(--icon-md)]",
        32: "size-[var(--control-md)] rounded-[9px] text-[length:var(--text-sm)] [&_svg]:size-[var(--icon-lg)]",
        36: "size-[var(--row-h)] rounded-card text-mono leading-none font-semibold [&_svg]:size-[var(--icon-lg)]",
        52: "size-[var(--tile-52)] rounded-xl text-[length:var(--text-xl)] [&_svg]:size-[var(--icon-xl)]",
      },
      tone: {
        accent: "bg-accent-tint text-accent-ink",
        success: "bg-success-tint text-success",
        info: "bg-info-tint text-info",
        wait: "bg-wait-tint text-wait-ink",
        folder: "bg-fill text-muted",
        pdf: "bg-danger-tint text-danger",
        doc: "bg-info-tint text-info",
        xls: "bg-csv-tint text-csv",
        danger: "bg-danger-tint text-danger",
        amber: "bg-amber-tint text-amber",
        teal: "bg-teal-tint text-teal",
        rose: "bg-rose-tint text-rose",
        tag: "bg-tag-tint text-tag",
        slate: "bg-slate-tint text-slate",
        cite: "bg-cite-tint text-cite",
        csv: "bg-csv-tint text-csv",
        rail: "bg-rail text-muted",
        neutral: "bg-fill text-muted",
      },
      ext: {
        true: "tracking-[-0.02em] uppercase",
        false: "",
      },
    },
    compoundVariants: [
      { size: "xs", ext: true, className: "text-[length:var(--text-4xs)]" },
      { size: "sm", ext: true, className: "text-[length:var(--text-4xs)]" },
      { size: "md", ext: true, className: "text-[length:var(--text-3xs)]" },
      { size: "lg", ext: true, className: "text-[length:var(--text-tile-sm)]" },
      {
        size: "xl",
        ext: true,
        className: "text-[length:var(--text-xl)] tracking-normal",
      },
      { size: 18, ext: true, className: "text-[length:var(--text-4xs)]" },
      { size: 20, ext: true, className: "text-[length:var(--text-4xs)]" },
      { size: 22, ext: true, className: "text-[length:var(--text-3xs)]" },
      { size: 24, ext: true, className: "text-[length:var(--text-3xs)]" },
      { size: 32, ext: true, className: "text-[length:var(--text-tile-sm)]" },
      { size: 36, ext: true, className: "text-[length:var(--text-tile-sm)]" },
      {
        size: 52,
        ext: true,
        className: "text-[length:var(--text-xl)] tracking-normal",
      },
    ],
    defaultVariants: { size: "md", ext: false },
  }
);

const EMOJI_SIZE: Record<string, string> = {
  xs: "text-[length:var(--text-tile-sm)] leading-none",
  sm: "text-[length:var(--text-tile-sm)] leading-none",
  md: "text-[length:var(--text-sm)] leading-none",
  lg: "text-[length:var(--text-lg)] leading-none",
  xl: "text-[length:var(--text-2xl)] leading-none",
  18: "text-[length:var(--text-tile-sm)] leading-none",
  20: "text-[length:var(--text-tile-sm)] leading-none",
  22: "text-[length:var(--text-sm)] leading-none",
  24: "text-[length:var(--text-sm)] leading-none",
  32: "text-[length:var(--text-lg)] leading-none",
  36: "text-[length:var(--text-lg)] leading-none",
  52: "text-[length:var(--text-2xl)] leading-none",
};

function iconSizeFor(size: TileSize): IconSize {
  if (size === "xs" || size === 18) return "xs";
  if (size === "sm" || size === 20) return "sm";
  if (
    size === "lg" ||
    size === "xl" ||
    size === 32 ||
    size === 36 ||
    size === 52
  ) {
    return "lg";
  }
  return "md";
}

export type TileSize = NonNullable<VariantProps<typeof tileVariants>["size"]>;
export type TileTone = NonNullable<VariantProps<typeof tileVariants>["tone"]>;

export interface TileProps extends Omit<
  ComponentPropsWithoutRef<"span">,
  "color"
> {
  size?: TileSize;
  tone?: TileTone;
  /** Форматирует 2–4-буквенное расширение файла (PDF, DOC, XLS). */
  ext?: boolean;
  /** Иконка дизайн-системы вместо текстовой метки. */
  icon?: IconName;
  /** Эмодзи вместо текстовой метки. */
  emoji?: string;
  /** Изображение внутри плитки (например, аватар). */
  src?: string;
  alt?: string;
  /** Индикатор непрочитанного поверх плитки. */
  unread?: boolean;
  /** Скругление 5px для 20px плитки в свитчере. */
  radius?: "check";
  /** Пользовательские цвета для динамических аватаров из данных. */
  color?: string;
  tint?: string;
  children?: ReactNode;
}

/** Квадратная плитка агента, папки или типа источника по шкале xs–xl. */
export function Tile({
  size = "md",
  tone,
  ext,
  icon,
  emoji,
  src,
  alt = "",
  unread = false,
  radius,
  color,
  tint,
  className,
  style,
  children,
  ...props
}: TileProps) {
  let content: ReactNode = children;
  if (content === undefined || content === null) {
    if (src) {
      content = (
        // eslint-disable-next-line @next/next/no-img-element -- Плитка DS принимает произвольные URL аватаров без фиксированного домена next/image.
        <img src={src} alt={alt} className="block size-full object-cover" />
      );
    } else if (emoji) {
      content = (
        <span className={EMOJI_SIZE[String(size)] ?? EMOJI_SIZE.md}>
          {emoji}
        </span>
      );
    } else if (icon) {
      content = <Icon name={icon} size={iconSizeFor(size)} />;
    }
  }

  const rawText = typeof content === "string" ? content.trim() : "";
  const autoExt =
    ext === undefined &&
    !icon &&
    !emoji &&
    !src &&
    rawText.length >= 2 &&
    rawText.length <= 4;
  const isExt = ext ?? autoExt;
  const isExt4 = isExt && rawText.length >= 4 && (size === "md" || size === 24);

  const inlineStyle =
    color || tint ? { ...style, color, backgroundColor: tint } : style;

  const tile = (
    <span
      aria-hidden={props["aria-label"] ? undefined : true}
      className={cn(
        tileVariants({ size, tone, ext: isExt }),
        "leading-[var(--leading-none)]",
        isExt4 && "text-[length:var(--text-4xs)]",
        radius === "check" && "rounded-[var(--radius-check)]",
        className
      )}
      style={inlineStyle}
      {...props}
    >
      {content}
    </span>
  );

  if (!unread) return tile;

  return (
    <span className="relative flex">
      {tile}
      <span
        aria-hidden="true"
        className="absolute -top-[var(--dot-offset)] -right-[var(--dot-offset)] size-[var(--dot-size)] rounded-pill bg-wait shadow-[0_0_0_var(--focus-ring)_var(--bg)]"
      />
    </span>
  );
}

export { tileVariants };
