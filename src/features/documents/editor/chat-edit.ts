import { Extension } from "@tiptap/core";
import type { Node as ProseMirrorNode, Slice } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

import type { PendingChatEdit } from "@/features/documents/model";

type KeptStatus = "pending" | "saved";

export type ChatEditStatus = KeptStatus | "reverted";

/**
 * Где в тексте правка из чата. Пока её не сохранили, она подсвечена; после
 * сохранения подсветки нет, но откатить правку всё ещё можно. Откаченная
 * помнит удалённые блоки, чтобы вернуть их на место.
 */
export type ChatEditState =
  | { status: KeptStatus; from: number; to: number }
  | { status: "reverted"; at: number; slice: Slice; was: KeptStatus }
  | null;

export const chatEditKey = new PluginKey<ChatEditState>("chatEdit");

type ChatEditMeta = { next: ChatEditState };

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    chatEdit: {
      /** Правка вошла в сохранённую версию: подсветка снимается. */
      markChatEditSaved: () => ReturnType;
      /** Откат из чата: блоки правки удаляются из текста. */
      revertChatEdit: () => ReturnType;
      /** Возврат откаченной правки: блоки встают туда же. */
      restoreChatEdit: () => ReturnType;
    };
  }
}

const SVG = "http://www.w3.org/2000/svg";

/** Значок чата для подписи: подпись — виджет вне React, поэтому SVG вручную. */
function chatIcon(): SVGSVGElement {
  const icon = document.createElementNS(SVG, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", "M4 5h16v11H9l-5 4z");
  icon.append(path);
  return icon;
}

/** Блоки верхнего уровня от заголовка правки: столько, сколько в ней. */
export function findChatEditRange(
  doc: ProseMirrorNode,
  edit: PendingChatEdit,
  status: KeptStatus = "pending"
): ChatEditState {
  let from = -1;
  let to = -1;
  let taken = 0;
  doc.forEach((node, offset) => {
    if (from < 0) {
      if (node.type.name !== "heading" || node.textContent !== edit.heading) {
        return;
      }
      from = offset;
    }
    if (taken < edit.blockCount) {
      taken += 1;
      to = offset + node.nodeSize;
    }
  });
  return from < 0 ? null : { status, from, to };
}

function blockDecorations(
  doc: ProseMirrorNode,
  from: number,
  to: number
): Decoration[] {
  const blocks: Decoration[] = [];
  doc.nodesBetween(from, to, (node, pos) => {
    const classes = ["chat-edit"];
    if (pos === from) classes.push("chat-edit-first");
    if (pos + node.nodeSize === to) classes.push("chat-edit-last");
    blocks.push(
      Decoration.node(pos, pos + node.nodeSize, { class: classes.join(" ") })
    );
    return false;
  });
  return blocks;
}

/**
 * Правка источника из чата: уже в тексте и подсвечена зелёным с подписью,
 * в каком чате она внесена. После сохранения подсветка снимается.
 */
export const ChatEdit = Extension.create<{ edit: PendingChatEdit | undefined }>(
  {
    name: "chatEdit",

    addOptions() {
      return { edit: undefined };
    },

    addCommands() {
      const meta = (next: ChatEditState): ChatEditMeta => ({ next });
      return {
        markChatEditSaved:
          () =>
          ({ state, tr, dispatch }) => {
            const current = chatEditKey.getState(state);
            if (current?.status !== "pending") return false;
            dispatch?.(
              tr.setMeta(chatEditKey, meta({ ...current, status: "saved" }))
            );
            return true;
          },
        revertChatEdit:
          () =>
          ({ state, tr, dispatch }) => {
            const current = chatEditKey.getState(state);
            if (!current || current.status === "reverted") return false;
            const slice = state.doc.slice(current.from, current.to);
            tr.delete(current.from, current.to);
            // Откат и возврат управляются из чата, а не Ctrl+Z: иначе отмена
            // вернула бы блоки, а правка осталась бы откаченной.
            tr.setMeta("addToHistory", false);
            dispatch?.(
              tr.setMeta(
                chatEditKey,
                meta({
                  status: "reverted",
                  at: current.from,
                  slice,
                  was: current.status,
                })
              )
            );
            return true;
          },
        restoreChatEdit:
          () =>
          ({ state, tr, dispatch }) => {
            const current = chatEditKey.getState(state);
            if (current?.status !== "reverted") return false;
            tr.insert(current.at, current.slice.content);
            tr.setMeta("addToHistory", false);
            dispatch?.(
              tr.setMeta(
                chatEditKey,
                meta({
                  status: current.was,
                  from: current.at,
                  to: current.at + current.slice.size,
                })
              )
            );
            return true;
          },
      };
    },

    addProseMirrorPlugins() {
      const { edit } = this.options;
      if (!edit) return [];
      return [
        new Plugin<ChatEditState>({
          key: chatEditKey,
          state: {
            init: (_, state) => findChatEditRange(state.doc, edit),
            apply: (tr, current) => {
              const change = tr.getMeta(chatEditKey) as
                ChatEditMeta | undefined;
              if (change) return change.next;
              if (!current || !tr.docChanged) return current;
              if (current.status === "reverted") {
                return { ...current, at: tr.mapping.map(current.at) };
              }
              const from = tr.mapping.map(current.from, 1);
              const to = tr.mapping.map(current.to, -1);
              if (from < to) return { ...current, from, to };
              // Текст заменён целиком, например из исходного Markdown: правка
              // находится заново по заголовку. Если блоки удалили, следить не за чем.
              return findChatEditRange(tr.doc, edit, current.status);
            },
          },
          props: {
            decorations(state) {
              const current = chatEditKey.getState(state);
              if (current?.status !== "pending") return null;
              const label = Decoration.widget(
                current.from,
                () => {
                  const note = document.createElement("div");
                  note.className = "chat-edit-label";
                  note.append(
                    chatIcon(),
                    `Изменено в чате «${edit.chatTitle}» · не сохранено`
                  );
                  return note;
                },
                { side: -1, key: "chat-edit-label" }
              );
              return DecorationSet.create(state.doc, [
                label,
                ...blockDecorations(state.doc, current.from, current.to),
              ]);
            },
          },
        }),
      ];
    },
  }
);
