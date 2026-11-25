import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/** Дуга-лоадер: шаг или действие выполняется. Цвет задаёт text-*. */
function Spinner({
  label,
  className,
}: {
  /** Подпись для скринридера; без неё лоадер декоративный. */
  label?: string;
  className?: string;
}) {
  return (
    <Icon
      name="loader-circle"
      size="sm"
      label={label}
      className={cn("animate-spin-fast", className)}
    />
  );
}

export { Spinner };
