import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";

type CompletionState = { enabled: boolean; accepted: boolean };

export const completionKey = new PluginKey<CompletionState>("completion");

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    completion: {
      /** Включает или выключает серый текст автодополнения. */
      setCompletionEnabled: (enabled: boolean) => ReturnType;
    };
  }
}

/** Курсор в конце последнего абзаца: сюда ассистент предлагает продолжение. */
function atDocumentEnd(state: EditorState): boolean {
  const { selection, doc } = state;
  if (!selection.empty) return false;
  const { $head } = selection;
  return (
    $head.parent.isTextblock &&
    $head.parentOffset === $head.parent.content.size &&
    $head.after() === doc.content.size
  );
}

function suggestionVisible(state: EditorState, text: string | undefined) {
  const plugin = completionKey.getState(state);
  return (
    !!text && !!plugin?.enabled && !plugin.accepted && atDocumentEnd(state)
  );
}

/**
 * Подсказка висит поверх каретки и не входит в поток текста:
 * ширина редактора, отступы и полоса прокрутки от неё не меняются.
 */
function suggestionView(editorView: EditorView, text: string | undefined) {
  let ghost: HTMLSpanElement | null = null;
  let current = editorView;

  function hide() {
    ghost?.remove();
    ghost = null;
  }

  function place() {
    const hidden = current.dom.offsetParent === null;
    if (!text || hidden || !suggestionVisible(current.state, text)) {
      hide();
      return;
    }
    if (!ghost) {
      ghost = document.createElement("span");
      ghost.className = "completion";
      ghost.setAttribute("aria-hidden", "true");
      const caret = document.createElement("span");
      caret.className = "caret-thin";
      const hint = document.createElement("kbd");
      hint.textContent = "Tab";
      ghost.append(caret, document.createTextNode(text), hint);
      current.dom.append(ghost);
    }
    const coords = current.coordsAtPos(current.state.selection.head);
    ghost.style.left = `${coords.left}px`;
    ghost.style.top = `${coords.top}px`;
    ghost.style.lineHeight = `${coords.bottom - coords.top}px`;
  }

  window.addEventListener("scroll", place, true);
  window.addEventListener("resize", place);
  place();

  return {
    update(view: EditorView) {
      current = view;
      place();
    },
    destroy() {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      hide();
    },
  };
}

/**
 * Автодополнение: серый текст продолжения в конце документа, Tab принимает.
 * В демо продолжение одно, после принятия больше не предлагается.
 */
export const Completion = Extension.create<{ text: string | undefined }>({
  name: "completion",

  addOptions() {
    return { text: undefined };
  },

  addCommands() {
    return {
      setCompletionEnabled:
        (enabled) =>
        ({ tr, dispatch }) => {
          dispatch?.(tr.setMeta(completionKey, { enabled }));
          return true;
        },
    };
  },

  addKeyboardShortcuts() {
    return {
      Tab: ({ editor }) => {
        const { text } = this.options;
        if (!text || !suggestionVisible(editor.state, text)) return false;
        return editor
          .chain()
          .command(({ tr }) => {
            tr.setMeta(completionKey, { accepted: true });
            return true;
          })
          .insertContent(text)
          .run();
      },
    };
  },

  addProseMirrorPlugins() {
    const { text } = this.options;
    return [
      new Plugin<CompletionState>({
        key: completionKey,
        state: {
          init: () => ({ enabled: true, accepted: false }),
          apply: (tr, value) => {
            const patch = tr.getMeta(completionKey) as
              Partial<CompletionState> | undefined;
            return patch ? { ...value, ...patch } : value;
          },
        },
        view: (editorView) => suggestionView(editorView, text),
      }),
    ];
  },
});
