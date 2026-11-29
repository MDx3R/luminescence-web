import { type TagTone, tagTone } from "@/features/sources/tags";
import { cn } from "@/lib/utils";

/** Подложка и текст тега каждого цвета. */
export const TAG_TONE_CLASS: Record<TagTone, string> = {
  blue: "bg-info-tint text-cite",
  amber: "bg-wait-tint text-wait-ink",
  purple: "bg-tag-tint text-tag",
  red: "bg-danger-tint text-danger",
};

/** Тег источника в строке списка. */
export function TagLabel({ tag }: { tag: string }) {
  return (
    <span
      className={cn(
        "text-ui-xs rounded-[3px] px-[5px] font-mono",
        TAG_TONE_CLASS[tagTone(tag)]
      )}
    >
      {tag}
    </span>
  );
}
