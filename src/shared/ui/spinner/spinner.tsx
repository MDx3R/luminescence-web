import { cn } from "@/shared/lib/utils";
import { Icon } from "@/shared/ui/icon";

export interface SpinnerProps {
  /** Подпись для скринридера; без неё лоадер декоративный. */
  label?: string;
  className?: string;
}

/** Дуга-лоадер: шаг или действие выполняется. Цвет задаёт text-*. */
export function Spinner({ label, className }: SpinnerProps) {
  return (
    <Icon
      name="loader-circle"
      size="sm"
      label={label}
      className={cn(
        "animate-[spin_var(--duration-spin)_linear_infinite]",
        className
      )}
    />
  );
}
