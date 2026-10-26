import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FieldProps = {
  label: ReactNode;
  /** Поле с собственным label (input, select): подпись связывается через htmlFor. */
  htmlFor?: string;
  /** compact — мелкая подпись для полей в сетке параметров. */
  size?: "default" | "compact";
  className?: string;
  children: ReactNode;
};

/** Подпись над полем настроек правой панели. */
function Field({
  label,
  htmlFor,
  size = "default",
  className,
  children,
}: FieldProps) {
  const compact = size === "compact";
  const labelClassName = cn(
    "text-muted-foreground",
    compact ? "text-meta" : "text-label"
  );

  return (
    <div
      className={cn(
        "flex flex-col",
        compact ? "gap-[3px]" : "gap-[5px]",
        className
      )}
    >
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
