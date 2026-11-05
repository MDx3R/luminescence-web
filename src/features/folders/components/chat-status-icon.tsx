import { RingSpinner } from "@/components/ui/ring-spinner";
import type { ChatStatus } from "@/features/folders/model";

/** Значок статуса чата 16×16: лоадер или точка нового ответа. */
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
      return <RingSpinner className="size-3 border-[1.7px]" />;
    case "unread":
      return <span className="size-[7px] rounded-full bg-unread" />;
  }
}
