import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/shared/lib/utils";

const entityAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-semibold",
  {
    variants: {
      size: {
        "2xs":
          "size-[var(--icon-lg)] rounded-[var(--radius-check)] text-mono-sm",
        xs: "size-[var(--status)] rounded-[var(--radius-check)] text-ui-meta",
        sm: "size-[22px] rounded-md text-ui-meta",
        md: "size-[var(--tile-24)] rounded-md text-ui-row",
        lg: "size-[var(--seg-h)] rounded-md text-ui-row",
        xl: "size-[var(--control-md)] rounded-lg text-ui-title",
        /** Карточка библиотеки. */
        card: "size-[var(--control-sm)] rounded-[7px] text-ui",
        /** Заголовок просмотра карточки библиотеки. */
        "3xl": "size-[38px] rounded-[9px] text-[length:var(--text-mono)]",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export type EntityAvatarProps = VariantProps<typeof entityAvatarVariants> & {
  initial: string;
  color: string;
  tint: string;
  className?: string;
};

/** Плитка с буквой: аватар пресета. Цвета приходят из данных. */
export function EntityAvatar({
  initial,
  color,
  tint,
  size,
  className,
}: EntityAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(entityAvatarVariants({ size }), className)}
      style={{ color, backgroundColor: tint }}
    >
      {initial}
    </span>
  );
}

export { entityAvatarVariants };
