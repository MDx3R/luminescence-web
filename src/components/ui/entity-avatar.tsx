import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const entityAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center font-semibold",
  {
    variants: {
      size: {
        "2xs": "size-[18px] rounded-[5px] text-micro",
        xs: "size-5 rounded-[5px] text-caption",
        sm: "size-[22px] rounded-md text-caption",
        md: "size-6 rounded-md text-label",
        lg: "size-[26px] rounded-md text-label",
        xl: "size-8 rounded-lg text-heading",
        /** Карточка библиотеки. */
        card: "size-[30px] rounded-[7px] text-body",
        /** Заголовок истории агента. */
        "2xl": "size-9 rounded-[10px] text-[15px]",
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

/** Плитка с буквой: аватар агента, пресета или графа. Цвета приходят из данных. */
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
