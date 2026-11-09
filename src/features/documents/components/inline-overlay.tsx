"use client";

import {
  getTextBetween,
  getTextSerializersFromSchema,
  type Editor,
} from "@tiptap/core";
import { TextSelection } from "@tiptap/pm/state";
import { useEditorState } from "@tiptap/react";
import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { AnchoredPopup } from "@/features/documents/components/anchored-popup";
import { FormatToolbar } from "@/features/documents/components/format-toolbar";
import { FragmentThreadPopup } from "@/features/documents/components/fragment-thread-popup";
import {
  InlineAskPanel,
  InlineDiffPanel,
} from "@/features/documents/components/inline-ai-panel";
import { QuickActionsMenu } from "@/features/documents/components/selection-menu";
import {
  EMPTY_NOTES,
  fragmentNoteKey,
} from "@/features/documents/editor/fragment-note";
import { inlineEditKey } from "@/features/documents/editor/inline-edit";
import {
  type InlineAction,
  customVariant,
  inlineVariants,
} from "@/features/documents/inline-actions";
import type { DocumentText } from "@/features/documents/model";
import { useDocumentStore } from "@/features/documents/store/document-store-context";

/** Что знает инлайн-редактор о документе и чате рядом с ним. */
export type InlineConfig = {
  /** Путь документа в цитате, которая уходит в чат. */
  quotePath: string;
  /** Вопрос к фрагменту, если в поле ничего не написано. */
  defaultQuestion: string;
  /** Ассистент, который предлагает правку. */
  assistantName: string;
  /** Строка агента в меню быстрых действий. */
  assistant: { name: string; initial: string; tint: string; color: string };
  sendToChatLabel: string;
};

/** Что сейчас предложено: действие или свой запрос, и номер варианта. */
type Proposal =
  | { kind: "action"; action: InlineAction; attempt: number }
  | { kind: "custom"; request: string };

type Anchor = {
  toolbarTop: number;
  left: number;
  block: HTMLElement;
};

/** Островок стоит на 50px выше абзаца, как в макете. */
const TOOLBAR_OFFSET = 50;

function useInlineState(editor: Editor) {
  return useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const { selection } = current.state;
      return {
        from: selection.from,
        to: selection.to,
        textSelected: !selection.empty && selection instanceof TextSelection,
        focused: current.isFocused,
        inline: inlineEditKey.getState(current.state) ?? null,
        docSize: current.state.doc.content.size,
        notes: fragmentNoteKey.getState(current.state) ?? EMPTY_NOTES,
      };
    },
  });
}

/** Островок относительно статьи: на 50px выше абзаца выделения. */
function useAnchor(
  editor: Editor,
  article: RefObject<HTMLElement | null>,
  range: { from: number; to: number } | null,
  /** Меняется, когда панели или текст сдвигают вёрстку. */
  layoutKey: string
): Anchor | null {
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const from = range?.from;
  const to = range?.to;

  useLayoutEffect(() => {
    const container = article.current;
    if (!container || from === undefined || to === undefined) return;
    function measure() {
      if (!container || from === undefined || to === undefined) return;
      if (editor.isDestroyed) return;
      const box = container.getBoundingClientRect();
      const $to = editor.state.doc.resolve(to);
      const block = editor.view.nodeDOM($to.depth > 0 ? $to.before(1) : to);
      if (!(block instanceof HTMLElement)) return;
      const blockBox = block.getBoundingClientRect();
      setAnchor({
        toolbarTop: blockBox.top - box.top - TOOLBAR_OFFSET,
        left: blockBox.left - box.left,
        block,
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [editor, article, from, to, layoutKey]);

  return range ? anchor : null;
}

/**
 * Инлайн-редактор поверх текста: островок над абзацем, а окна правки
 * и заметки — над видимой частью выделения.
 */
export function InlineOverlay({
  editor,
  text,
  config,
  article,
  scrollRef,
}: {
  editor: Editor;
  text: DocumentText;
  config: InlineConfig;
  article: RefObject<HTMLElement | null>;
  scrollRef: RefObject<HTMLElement | null>;
}) {
  const sendToChat = useDocumentStore((state) => state.sendToChat);
  const state = useInlineState(editor);
  const [popupOpen, setPopupOpen] = useState(false);
  // Фокус ушёл с текста на панель с клавиатуры: панель не прячется.
  const [focusInside, setFocusInside] = useState(false);
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [composing, setComposing] = useState<{
    from: number;
    to: number;
  } | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const { inline, notes } = state;
  const openThread =
    notes.threads.find((thread) => thread.id === notes.openId) ?? null;
  const noteOpen = composing !== null || openThread !== null;
  const stage = inline
    ? inline.proposal
      ? "diff"
      : "ask"
    : state.textSelected &&
        (state.focused || popupOpen || focusInside || actionsOpen || noteOpen)
      ? "format"
      : null;
  const range = inline ?? (stage ? state : null);
  const anchor = useAnchor(editor, article, range, `${stage}:${state.docSize}`);
  if (!state.textSelected && actionsOpen) setActionsOpen(false);

  // Клик мимо панели закрывает её, пока правка не предложена.
  useEffect(() => {
    // Окна ссылки и источников панели открыты вне неё: клик в них не мимо.
    if (stage !== "ask" || popupOpen) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (overlayRef.current?.contains(target as Node)) return;
      if (
        target instanceof Element &&
        target.closest("[data-anchored-popup]")
      ) {
        return;
      }
      editor.commands.closeInlineEdit();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [editor, stage, popupOpen]);

  const fragment = range
    ? getTextBetween(editor.state.doc, range, {
        textSerializers: getTextSerializersFromSchema(editor.schema),
      })
    : "";

  function propose(next: Proposal) {
    const variant =
      next.kind === "custom"
        ? {
            label: `По запросу: «${next.request}»`,
            text: customVariant(text.inlineDemo, fragment),
          }
        : {
            label: next.action.label,
            text: pickVariant(next.action, next.attempt),
          };
    setProposal(next);
    editor.commands.proposeInlineEdit(variant);
  }

  function variantsOf(action: InlineAction): string[] {
    return inlineVariants(
      text.inlineDemo,
      fragment,
      action.id,
      text.citations.length
    );
  }

  function pickVariant(action: InlineAction, attempt: number): string {
    const variants = variantsOf(action);
    return variants[attempt % variants.length] ?? fragment;
  }

  function close() {
    editor.chain().closeInlineEdit().focus().run();
  }

  function toggleActions() {
    if (!actionsOpen) {
      setComposing(null);
      editor.commands.openFragmentThread(null);
    }
    setActionsOpen((open) => !open);
  }

  function toggleComment() {
    if (composing || openThread) {
      setComposing(null);
      editor.commands.openFragmentThread(null);
      return;
    }
    const inline = inlineEditKey.getState(editor.state);
    const selection = editor.state.selection;
    const from = inline?.from ?? selection.from;
    const to = inline?.to ?? selection.to;
    if (from === to) return;
    setActionsOpen(false);
    setComposing({ from, to });
    // «Написать заметку…» открывает свой композитор. Поле правки закрывается,
    // а заливка фрагмента остаётся на том же диапазоне.
    editor.chain().setTextSelection({ from, to }).closeInlineEdit().run();
  }

  const actionRange = state.textSelected
    ? { from: state.from, to: state.to }
    : null;
  const noteRange = openThread ?? composing;

  return (
    <>
      {stage && stage !== "diff" && anchor && range && (
        <div
          ref={overlayRef}
          onFocus={() => setFocusInside(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) {
              setFocusInside(false);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
          }}
        >
          <FormatToolbar
            editor={editor}
            citations={text.citations}
            menuAnchor={anchor.block}
            actionsOpen={actionsOpen}
            noteOpen={noteOpen}
            onPopupChange={setPopupOpen}
            onActionsToggle={toggleActions}
            onComment={toggleComment}
            style={{ top: anchor.toolbarTop, left: anchor.left - 4 }}
          />
        </div>
      )}
      {stage === "ask" && range && (
        <AnchoredPopup
          editor={editor}
          article={article}
          scrollRef={scrollRef}
          range={range}
          label="Изменить фрагмент"
          dismissOnPointerDown={false}
          onClose={close}
        >
          <InlineAskPanel
            citeHint={text.inlineDemo?.citeFrom ?? "из источников документа"}
            sendToChatLabel={config.sendToChatLabel}
            onAsk={(request) => propose({ kind: "custom", request })}
            onSendToChat={(request) => {
              sendToChat(request || config.defaultQuestion, {
                path: config.quotePath,
                text: fragment,
              });
              editor.commands.closeInlineEdit();
            }}
            onAction={(action) =>
              propose({ kind: "action", action, attempt: 0 })
            }
          />
        </AnchoredPopup>
      )}
      {stage === "diff" && inline?.proposal && range && (
        <AnchoredPopup
          editor={editor}
          article={article}
          scrollRef={scrollRef}
          range={range}
          label="Предложенная правка"
          dismissOnPointerDown={false}
          onClose={close}
        >
          <InlineDiffPanel
            label={inline.proposal.label}
            assistantName={config.assistantName}
            onAccept={() => editor.chain().acceptInlineEdit().focus().run()}
            onReject={close}
            onRetry={
              proposal?.kind === "action" &&
              variantsOf(proposal.action).length > 1
                ? () => propose({ ...proposal, attempt: proposal.attempt + 1 })
                : undefined
            }
            onRefine={() => editor.commands.proposeInlineEdit(null)}
          />
        </AnchoredPopup>
      )}
      {actionsOpen && actionRange && (
        <AnchoredPopup
          editor={editor}
          article={article}
          scrollRef={scrollRef}
          range={actionRange}
          label="Быстрые действия ИИ"
          onClose={() => setActionsOpen(false)}
        >
          <QuickActionsMenu
            assistant={config.assistant}
            onAction={(action) => {
              const source = getTextBetween(editor.state.doc, actionRange, {
                textSerializers: getTextSerializersFromSchema(editor.schema),
              });
              const [mock] = inlineVariants(
                text.inlineDemo,
                source,
                action.id,
                text.citations.length
              );
              editor.commands.applySelectionMock(mock ?? source);
              setActionsOpen(false);
            }}
          />
        </AnchoredPopup>
      )}
      {noteRange && (
        <FragmentThreadPopup
          key={openThread?.id ?? "new"}
          editor={editor}
          article={article}
          scrollRef={scrollRef}
          range={noteRange}
          thread={openThread}
          onClose={() => {
            setComposing(null);
            editor.commands.openFragmentThread(null);
          }}
        />
      )}
    </>
  );
}
