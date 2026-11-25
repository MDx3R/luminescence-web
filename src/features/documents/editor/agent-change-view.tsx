"use client";

import { useEditorState, type ReactNodeViewProps } from "@tiptap/react";
import { NodeViewWrapper } from "@tiptap/react";
import type { MouseEvent } from "react";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { agentReviewKey } from "@/features/documents/editor/agent-review";
import { useAgentReviewActions } from "@/features/documents/editor/use-agent-review";
import { cn } from "@/lib/utils";

/**
 * Правка в строке: зачёркнутый текст, вставка и пилюля ✓ / ✕ над ней.
 * Пилюля видна у выбранной правки и при наведении.
 */
export function AgentChangeView({ node, editor }: ReactNodeViewProps) {
  const id = String(node.attrs.id);
  const deleted = String(node.attrs.deleted);
  const inserted = String(node.attrs.inserted);
  const { accept, reject } = useAgentReviewActions(editor);
  const { current, clean } = useEditorState({
    editor,
    selector: ({ editor: currentEditor }) => {
      const review = agentReviewKey.getState(currentEditor.state);
      return {
        current: review?.currentId === id,
        clean: review?.clean ?? false,
      };
    },
  });

  return (
    <NodeViewWrapper
      as="span"
      data-agent-id={id}
      role="group"
      aria-label="Правка агента"
      contentEditable={false}
      onClick={() => editor.commands.focusAgentChange(id)}
      onMouseDown={(event: MouseEvent<HTMLElement>) => {
        const target = event.target;
        if (target instanceof Element && target.closest("button")) return;
        event.preventDefault();
      }}
      className={cn(
        "agent-change",
        current && "is-current",
        clean && "is-clean"
      )}
    >
      <span className="agent-change-bar">
        <span className="border-border-strong shadow-popover flex gap-0.5 rounded-full border bg-surface p-1">
          <IconButton
            label="Принять"
            tooltipSide="top"
            size="md"
            className="rounded-full text-success hover:bg-hover hover:text-success"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              accept(id);
            }}
          >
            <Icon name="check" size="md" />
          </IconButton>
          <IconButton
            label="Отклонить"
            tooltipSide="top"
            size="md"
            className="text-danger-foreground hover:text-danger-foreground rounded-full hover:bg-hover"
            onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => {
              event.stopPropagation();
              reject(id);
            }}
          >
            <Icon name="close" size="md" />
          </IconButton>
        </span>
      </span>
      {deleted ? <del>{deleted}</del> : null}
      {inserted ? <ins>{inserted}</ins> : null}
    </NodeViewWrapper>
  );
}
