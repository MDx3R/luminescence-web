"use client";

import type { Editor } from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { useEditorState } from "@tiptap/react";
import { type RefObject, useLayoutEffect, useState } from "react";

import { fragmentNoteKey } from "@/features/documents/editor/fragment-note";
import { inlineEditKey } from "@/features/documents/editor/inline-edit";
import {
  selectionLineRects,
  rangeClientRects,
  type AnchorRange,
} from "@/features/documents/editor/selection-anchor";

type Paint = {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

type NoteMark = {
  id: string;
  lines: Paint[];
  iconTop: number;
  count: number;
};

/**
 * Заливка выделения и янтарная линия заметки по строкам диапазона.
 * Значок заметки стоит на правом поле у первой строки треда.
 */
export function LineMarks({
  editor,
  article,
  scrollRef,
}: {
  editor: Editor;
  article: RefObject<HTMLElement | null>;
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const version = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const { selection } = current.state;
      const notes = fragmentNoteKey.getState(current.state);
      const inline = inlineEditKey.getState(current.state);
      const threads = notes?.threads
        .map(
          (thread) =>
            `${thread.id}:${thread.from}:${thread.to}:${thread.messages.length}`
        )
        .join("|");
      return [
        selection.from,
        selection.to,
        selection.empty,
        selection instanceof TextSelection,
        current.state.doc.content.size,
        threads ?? "",
        inline?.from ?? "",
        inline?.to ?? "",
        inline?.proposal ? 1 : 0,
      ].join(":");
    },
  });
  const [selection, setSelection] = useState<Paint[]>([]);
  const [notes, setNotes] = useState<NoteMark[]>([]);

  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    function measure() {
      const column = article.current;
      if (!column || editor.isDestroyed) return;
      const origin = column.getBoundingClientRect();
      const { state } = editor;
      const { selection: current } = state;
      const inline = inlineEditKey.getState(state);
      const highlight: AnchorRange | null =
        inline && !inline.proposal
          ? inline
          : !current.empty && current instanceof TextSelection
            ? { from: current.from, to: current.to }
            : null;
      setSelection(
        highlight
          ? selectionLineRects(editor, highlight).map((rect, index) =>
              paintOf(rect, origin, `sel-${index}`)
            )
          : []
      );
      const threads = fragmentNoteKey.getState(state)?.threads ?? [];
      setNotes(
        threads.flatMap((thread) => {
          const lines = rangeClientRects(editor, thread).map((rect, index) =>
            paintOf(rect, origin, `${thread.id}-${index}`)
          );
          const first = lines[0];
          if (!first) return [];
          return [
            {
              id: thread.id,
              lines,
              iconTop: first.top,
              count: thread.messages.length,
            },
          ];
        })
      );
    }
    measure();
    scroll?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      scroll?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [article, editor, scrollRef, version]);

  return (
    <>
      {selection.map((rect) => (
        <span
          key={rect.key}
          aria-hidden
          className="pointer-events-none absolute z-[-1] rounded-[2px]"
          style={{
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            background: "var(--color-selection)",
            boxShadow: "0 0 0 1px var(--color-selection)",
          }}
        />
      ))}
      {notes.map((note) => (
        <span key={note.id}>
          {note.lines.map((line) => (
            <span
              key={line.key}
              aria-hidden
              className="pointer-events-none absolute z-[-1] h-0.5 rounded-sm bg-[#e9c46a]"
              style={{
                left: line.left,
                top: line.top + line.height - 2,
                width: line.width,
              }}
            />
          ))}
          <button
            type="button"
            className="absolute right-0.5 z-20 inline-flex h-6 cursor-pointer items-center gap-[3px] rounded-md border-0 bg-transparent px-1 text-[11.5px] font-semibold text-caution hover:bg-hover"
            style={{ top: note.iconTop }}
            aria-label={
              note.count > 1
                ? `Заметка, сообщений: ${note.count}`
                : "Заметка к фрагменту"
            }
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => editor.commands.openFragmentThread(note.id)}
          >
            <CommentMark />
            {note.count > 1 ? note.count : null}
          </button>
        </span>
      ))}
    </>
  );
}

function paintOf(
  rect: { left: number; top: number; width: number; height: number },
  origin: DOMRect,
  key: string
): Paint {
  return {
    key,
    left: rect.left - origin.left,
    top: rect.top - origin.top,
    width: rect.width,
    height: rect.height,
  };
}

function CommentMark() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.5-4.3A7.5 7.5 0 1 1 20 11.5z" />
    </svg>
  );
}
