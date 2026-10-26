import type { ChatStatus } from "@/features/folders/model";

/** Значок статуса чата 16×16: лоадер, точка или пиктограмма. */
export function ChatStatusIcon({ status }: { status: ChatStatus }) {
  return (
    <span className="inline-flex size-4 shrink-0 items-center justify-center">
      <StatusGlyph status={status} />
    </span>
  );
}

function StatusGlyph({ status }: { status: ChatStatus }) {
  switch (status) {
    case "running":
      return (
        <span className="size-3 animate-spin-fast rounded-full border-[1.7px] border-accent-ring border-t-accent" />
      );
    case "unread":
      return <span className="size-[7px] rounded-full bg-unread" />;
    case "waiting":
      return (
        <span className="size-[7px] rounded-full bg-warning shadow-[0_0_0_2.5px_var(--color-warning-soft)]" />
      );
    case "paused":
      return (
        <svg viewBox="0 0 24 24" className="size-2.5 fill-subtle-foreground">
          <rect x="5" y="4" width="5" height="16" rx="1" />
          <rect x="14" y="4" width="5" height="16" rx="1" />
        </svg>
      );
    case "error":
      return (
        <svg viewBox="0 0 24 24" fill="none" className="size-3">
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
