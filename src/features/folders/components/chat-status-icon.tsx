import { Icon } from "@/components/icon";
import type { ChatStatus } from "@/features/folders/model";

/**
 * Значок статуса в строке чата. Размер самого знака, без слота:
 * кольцо 12px, точки 7px. Кольцо здесь не крутится.
 */
export function ChatStatusIcon({ status }: { status: ChatStatus }) {
  switch (status) {
    case "running":
      return (
        <span className="border-accent-ring box-border size-3 shrink-0 rounded-full border-[1.7px] border-t-accent" />
      );
    case "unread":
      return <span className="bg-unread size-[7px] shrink-0 rounded-full" />;
    case "waiting":
      return (
        <span className="bg-warning size-[7px] shrink-0 rounded-full shadow-[0_0_0_2.5px_var(--color-warning-soft)]" />
      );
    case "error":
      return (
        <Icon name="circle-alert" size="sm" className="text-danger-icon" />
      );
  }
}
