import { FileIcon } from "@/components/icons";
import type { StepFile } from "@/features/runs/model";
import { cn } from "@/lib/utils";

const CHANGE = {
  created: {
    label: "создан",
    className: "bg-success-soft text-approve-foreground",
  },
  modified: { label: "изменён", className: "bg-accent-soft text-link" },
} as const;

/** Файлы, которые агент создал или изменил: дописывает система, не агент. */
export function StepFiles({ files }: { files: StepFile[] }) {
  if (files.length === 0) return null;
  return (
    <ul
      aria-label="Файлы агента"
      className="flex flex-col overflow-hidden rounded-lg border border-hover"
    >
      {files.map((file, index) => {
        const change = CHANGE[file.change];
        return (
          <li
            key={file.name}
            className={cn(
              "flex min-w-0 items-center gap-2 px-[9px] py-[5px] text-label",
              index > 0 && "border-t border-hover"
            )}
          >
            <FileIcon className="size-[13px] shrink-0 stroke-[1.8] text-muted-foreground" />
            <span className="font-mono text-meta whitespace-nowrap">
              {file.name}
            </span>
            <span
              className={cn(
                "rounded-lg px-1.5 text-micro whitespace-nowrap",
                change.className
              )}
            >
              {change.label}
            </span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">
              {file.summary}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
