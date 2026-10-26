"use client";

import { Node, mergeAttributes } from "@tiptap/core";
import {
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type ReactNodeViewProps,
} from "@tiptap/react";

import { CitationButton } from "@/features/chats/components/citation";
import type { CitedSource } from "@/features/chats/model";

type CitationOptions = {
  /** Источники по номеру ссылки: первый — [1]. */
  sources: CitedSource[];
};

/**
 * «[2]» в Markdown, но не ссылка «[2](url)», не «[2][ref]» и не определение
 * ссылки «[2]: https://…».
 */
const NOT_A_LINK = String.raw`(?![([]|:\s*\w+:\/\/)`;
const CITATION = new RegExp(String.raw`^\[(\d+)\]${NOT_A_LINK}`);
const CITATION_START = new RegExp(String.raw`\[\d+\]${NOT_A_LINK}`);

/**
 * Ссылка на источник «[n]»: в Markdown — номер в скобках, в редакторе —
 * номер с подсказкой, что это за источник.
 */
export const Citation = Node.create<CitationOptions>({
  name: "citation",
  group: "inline",
  inline: true,
  atom: true,

  addOptions() {
    return { sources: [] };
  },

  addAttributes() {
    return {
      number: {
        default: 1,
        parseHTML: (element) => Number(element.dataset.citation),
        renderHTML: (attributes) => ({ "data-citation": attributes.number }),
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-citation]" }];
  },

  renderHTML({ node, HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), `[${node.attrs.number}]`];
  },

  renderText({ node }) {
    return `[${node.attrs.number}]`;
  },

  addNodeView() {
    return ReactNodeViewRenderer(CitationView);
  },

  markdownTokenName: "citation",

  markdownTokenizer: {
    name: "citation",
    level: "inline",
    start: (src) => src.search(CITATION_START),
    tokenize: (src) => {
      const match = CITATION.exec(src);
      if (!match) return undefined;
      return { type: "citation", raw: match[0], number: Number(match[1]) };
    },
  },

  parseMarkdown: (token, helpers) =>
    helpers.createNode("citation", { number: token.number }),

  renderMarkdown: (node) => `[${node.attrs?.number}]`,
});

function CitationView({ node, extension }: ReactNodeViewProps) {
  const number = Number(node.attrs.number);
  const sources = (extension.options as CitationOptions).sources;

  return (
    <NodeViewWrapper as="span" contentEditable={false}>
      <CitationButton citation={number} source={sources[number - 1]} />
    </NodeViewWrapper>
  );
}
