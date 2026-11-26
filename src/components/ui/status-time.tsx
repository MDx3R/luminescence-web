import { cn } from "@/lib/utils";

/** Метка времени в строке чата без знака статуса — README StatusIndicator. */
function StatusTime({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <time
      dateTime={children}
      className={cn(
        "text-ui-meta tabular-nums text-faint",
        className
      )}
    >
      {children}
    </time>
  );
}

export { StatusTime };