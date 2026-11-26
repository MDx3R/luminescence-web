import { cn } from "@/lib/utils";

/** Кольцо-лоадер: чат или агент работает. Размер задаёт className. */
function RingSpinner({
  label,
  className,
}: {
  /** Подпись для скринридера; без неё лоадер декоративный. */
  label?: string;
  className?: string;
}) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "box-border inline-block size-[11px] shrink-0 animate-[spin_0.9s_linear_infinite] rounded-full border-[length:var(--spin-border)] border-line-control border-t-accent",
        className
      )}
    />
  );
}

export { RingSpinner };
