import { statusLabelFor } from "@/entities/folder/model/status";
import type { FolderChatStatus } from "@/entities/folder/model/types";
import { StatusIndicator } from "@/shared/ui/status-indicator";

export interface ChatStatusIconProps {
  status: FolderChatStatus;
  label?: string;
  wrapped?: boolean;
  className?: string;
}

/**
 * Read-only индикатор статуса чата для `trailing`-слота строки.
 * Инвариант DS: всегда размещается в `trailing`, никогда не заменяет ведущую иконку.
 */
export function ChatStatusIcon({
  status,
  label,
  wrapped = true,
  className,
}: ChatStatusIconProps) {
  const resolvedLabel = label ?? statusLabelFor(status);

  switch (status) {
    case "running":
      return (
        <StatusIndicator
          status="working"
          wrapped={wrapped}
          label={resolvedLabel}
          className={className}
        />
      );
    case "unread":
      return (
        <StatusIndicator
          status="new"
          label={resolvedLabel}
          className={className}
        />
      );
    case "waiting":
      return (
        <StatusIndicator
          status="waiting"
          label={resolvedLabel}
          className={className}
        />
      );
    case "error":
      return (
        <StatusIndicator
          status="error"
          label={resolvedLabel}
          className={className}
        />
      );
  }
}
