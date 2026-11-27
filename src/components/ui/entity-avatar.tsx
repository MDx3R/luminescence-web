import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const entityAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-semibold",
  {
    variants: {
      size: {
        "2xs":
          "size-[var(--icon-lg)] rounded-[var(--radius-check)] text-mono-sm",
        xs: "size-5 rounded-[var(--radius-check)] text-ui-meta",
        sm: "text-caption size-[22px] rounded-md",
        md: "text-label size-6 rounded-md",
        lg: "text-label size-[26px] rounded-md",
        xl: "text-heading size-8 rounded-lg",
        /** Карточка библиотеки. */
        card: "text-body size-[30px] rounded-[7px]",
        /** Заголовок просмотра карточки библиотеки. */
        "3xl": "size-[38px] rounded-[9px] text-[15px]",
      },
    },
    defaultVariants: { size: "md" },
  }
);

type EntityAvatarProps = VariantProps<typeof entityAvatarVariants> & {
  initial: string;
  color: string;
  tint: string;
  className?: string;
};

/** Плитка с буквой: аватар пресета. Цвета приходят из данных. */
function EntityAvatar({
  initial,
  color,
  tint,
  size,
  className,
}: EntityAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(entityAvatarVariants({ size }), className)}
      style={{ color, backgroundColor: tint }}
    >
      {initial}
    </span>
  );
}

export { EntityAvatar };
