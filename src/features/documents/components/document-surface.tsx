"use client";

import type { Editor } from "@tiptap/core";
import { EditorContent } from "@tiptap/react";
import { type RefObject, useRef, useState } from "react";

import {
  type InlineConfig,
  InlineOverlay,
} from "@/features/documents/components/inline-overlay";
import { LineMarks } from "@/features/documents/components/line-marks";
import type { DocumentText } from "@/features/documents/model";
import { useDocumentStore } from "@/features/documents/store/document-store-context";
import { cn } from "@/lib/utils";

/**
 * Текст документа: живой Markdown, где разметка видна только у строки
 * с курсором, или исходный Markdown. Редактор остаётся смонтированным
 * в обоих видах, чтобы не терять курсор и подсветки.
 */
export function DocumentSurface({
  editor,
  text,
  inline,
  scrollRef,
}: {
  /** Редактор создаётся после гидратации. */
  editor: Editor | null;
  text: DocumentText;
  inline: InlineConfig;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const view = useDocumentStore((state) => state.view);
  const articleRef = useRef<HTMLElement>(null);

  if (!editor) {
    return <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto" />;
  }
  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <article
        ref={articleRef}
        className={cn(
          "relative isolate mx-auto max-w-[660px] px-10 pt-10 pb-40",
          view !== "visual" && "hidden"
        )}
      >
        <EditorContent editor={editor} />
        {view === "visual" && (
          <LineMarks
            editor={editor}
            article={articleRef}
            scrollRef={scrollRef}
          />
        )}
        {view === "visual" && (
          <InlineOverlay
            editor={editor}
            text={text}
            config={inline}
            article={articleRef}
            scrollRef={scrollRef}
          />
        )}
      </article>
      {view === "markdown" && <MarkdownSource editor={editor} />}
    </div>
  );
}

/**
 * Исходный Markdown: правки сразу уходят в редактор, поэтому сохранение
 * и отметка «не сохранено» работают и здесь. Правка из чата после замены
 * текста находится заново по своему заголовку.
 */
function MarkdownSource({ editor }: { editor: Editor }) {
  const [markdown, setMarkdown] = useState(() => editor.getMarkdown());

  return (
    <label className="mx-auto block max-w-[680px] px-10 pt-10 pb-40">
      <span className="sr-only">Исходный Markdown</span>
      <textarea
        value={markdown}
        onChange={(event) => {
          setMarkdown(event.target.value);
          editor.commands.setContent(event.target.value, {
            contentType: "markdown",
            emitUpdate: true,
          });
        }}
        spellCheck={false}
        className="field-sizing-content w-full resize-none bg-transparent font-mono text-body leading-[1.75] break-words whitespace-pre-wrap outline-none"
      />
    </label>
  );
}
