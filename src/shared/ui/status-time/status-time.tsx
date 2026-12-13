import { cn } from "@/shared/lib/utils";

export interface StatusTimeProps {
  children: string;
  className?: string;
}

/** Метка времени в строке чата без знака статуса — README StatusIndicator. */
export function StatusTime({ children, className }: StatusTimeProps) {
  return (
    <time
      dateTime={children}
      className={cn(
        "text-[length:var(--text-xs)] leading-none font-normal text-faint tabular-nums",
        className
      )}
    >
      {children}
    </time>
  );
}
