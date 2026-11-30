"use client";

import type { ReactNode } from "react";

import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

/** Визуальная поверхность документа папки. */
export function DocumentVisualSurface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "box-border w-full py-6 pr-6 pl-10 text-[16px] leading-[1.6] text-ink",
        className
      )}
    >
      {children}
    </article>
  );
}

/** Поверхность исходного Markdown. */
export function DocumentMarkdownSurface({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  return (
    <pre
      className={cn(
        "m-0 box-border w-full p-6 font-mono text-[15px] leading-[1.6] font-normal whitespace-pre-wrap text-ink",
        className
      )}
    >
      {source}
    </pre>
  );
}

/** Заглушка изображения в документе. */
export function DocumentFigurePlaceholder({
  caption,
  className,
}: {
  caption: string;
  className?: string;
}) {
  return (
    <figure className={cn("m-0 mb-4 text-center", className)}>
      <div
        role="img"
        aria-label={caption}
        className="box-border flex w-full items-center justify-center rounded-md bg-fill p-8 text-muted"
      >
        <Icon name="image" size="lg" className="size-6" />
      </div>
      <figcaption className="mt-2 text-center text-[14px] leading-[1.5] font-medium">
        {caption}
      </figcaption>
    </figure>
  );
}
