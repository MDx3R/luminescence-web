import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FieldSize = "default" | "compact" | "mono";

type FieldProps = {
  label: ReactNode;
  /** Поле с собственным label (input, select): подпись связывается через htmlFor. */
  htmlFor?: string;
  /**
   * compact — мелкая подпись для полей в сетке параметров;
   * mono — моноширинная подпись строчными, как в окнах создания и публикации.
   */
  size?: FieldSize;
  className?: string;
  children: ReactNode;
};

const LABEL_CLASS_NAME: Record<FieldSize, string> = {
  default: "text-ui-meta text-subtle",
  compact: "text-ui-meta text-muted",
  mono: "font-mono text-ui-meta text-subtle",
};

const GAP_CLASS_NAME: Record<FieldSize, string> = {
  default: "gap-[var(--space-1)]",
  compact: "gap-[var(--space-1)]",
  mono: "gap-[var(--space-1-5)]",
};

/** Подпись над полем настроек правой панели. */
function Field({
  label,
  htmlFor,
  size = "default",
  className,
  children,
}: FieldProps) {
  const labelClassName = LABEL_CLASS_NAME[size];

  return (
    <div className={cn("flex flex-col", GAP_CLASS_NAME[size], className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className={labelClassName}>
          {label}
        </label>
      ) : (
        <span className={labelClassName}>{label}</span>
      )}
      {children}
    </div>
  );
}

export { Field };
