import { cn } from "@/shared/lib/utils";

export interface RingSpinnerProps {
  /** Подпись для скринридера; без неё лоадер декоративный. */
  label?: string;
  className?: string;
}

/** Кольцо-лоадер: чат или агент работает. Размер задаёт className. */
export function RingSpinner({ label, className }: RingSpinnerProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "box-border block size-[var(--spin-size)] shrink-0 animate-[spin_var(--duration-spin)_linear_infinite] rounded-pill border-[length:var(--spin-border)] border-line-control border-t-accent",
        className
      )}
    />
  );
}
