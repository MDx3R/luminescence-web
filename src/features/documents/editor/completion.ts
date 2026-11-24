import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, type EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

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

/** Серое продолжение внутри абзаца: переносится вместе со строкой. */
function completionWidget(text: string): HTMLSpanElement {
  const ghost = document.createElement("span");
  ghost.className = "completion";
  ghost.setAttribute("aria-hidden", "true");
  ghost.contentEditable = "false";
  const caret = document.createElement("span");
  caret.className = "caret-thin";
  const hint = document.createElement("kbd");
  hint.textContent = "Tab";
  ghost.append(caret, document.createTextNode(text), hint);
  return ghost;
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
        props: {
          decorations(state) {
            if (!text || !suggestionVisible(state, text)) return null;
            return DecorationSet.create(state.doc, [
              Decoration.widget(
                state.selection.head,
                () => completionWidget(text),
                {
                  side: 1,
                  ignoreSelection: true,
                  key: "completion",
                }
              ),
            ]);
          },
        },
      }),
    ];
  },
});
