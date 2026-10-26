import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type FieldProps = {
  label: ReactNode;
  /** Поле с собственным label (input, select): подпись связывается через htmlFor. */
  htmlFor?: string;
  className?: string;
  children: ReactNode;
};

/** Подпись над полем настроек правой панели. */
function Field({ label, htmlFor, className, children }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-[5px]", className)}>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="text-label text-muted-foreground">
          {label}
        </label>
      ) : (
        <span className="text-label text-muted-foreground">{label}</span>
      )}
      {children}
    </div>
  );
}

export { Field };
