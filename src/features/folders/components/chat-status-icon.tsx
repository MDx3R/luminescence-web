import type { ChatStatus } from "@/features/folders/model";

/**
 * Значок статуса в строке чата. Размер самого знака, без слота:
 * кольцо 12px, точки 7px. Кольцо здесь не крутится.
 */
export function ChatStatusIcon({ status }: { status: ChatStatus }) {
  switch (status) {
    case "running":
      return (
        <span className="box-border size-3 shrink-0 rounded-full border-[1.7px] border-accent-ring border-t-accent" />
      );
    case "unread":
      return <span className="size-[7px] shrink-0 rounded-full bg-unread" />;
    case "waiting":
      return (
        <span className="size-[7px] shrink-0 rounded-full bg-warning shadow-[0_0_0_2.5px_var(--color-warning-soft)]" />
      );
    case "error":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-3 shrink-0">
          <circle cx="12" cy="12" r="10" className="fill-danger-soft" />
          <path
            d="M12 7v6M12 16.5v.5"
            className="stroke-danger-icon"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
