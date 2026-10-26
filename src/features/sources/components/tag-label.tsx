import { type TagTone, tagTone } from "@/features/sources/tags";
import { cn } from "@/lib/utils";

/** Подложка и текст тега каждого цвета. */
export const TAG_TONE_CLASS: Record<TagTone, string> = {
  blue: "bg-label-blue-soft text-label-blue",
  amber: "bg-warning-soft text-warning-foreground",
  purple: "bg-label-purple-soft text-label-purple",
  red: "bg-danger-soft text-danger-foreground",
};

/** Тег источника в строке списка. */
export function TagLabel({ tag }: { tag: string }) {
  return (
    <span
      className={cn(
        "rounded-[3px] px-[5px] font-mono text-micro",
        TAG_TONE_CLASS[tagTone(tag)]
      )}
    >
      {tag}
    </span>
  );
}
