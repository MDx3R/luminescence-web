import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { SourcePicker } from "./source-picker";

const noop = () => {};

const meta = {
  title: "components/SourcePicker",
  component: SourcePicker,
} satisfies Meta<typeof SourcePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FolderSources: Story = {
  args: {
    ariaLabel: "Источники папки",
    searchPlaceholder: "База знаний или источник",
    onQueryChange: noop,
    tagFilters: ["#препринт", "#методичка", "#гост"],
    activeTag: null,
    onTagFilter: noop,
    lockedRows: [
      {
        tile: <Tile size="md" tone="accent" icon="folder" />,
        title: "Документы папки",
        sub: "6 документов",
        tip: "Снять нельзя",
      },
    ],
    sections: [
      {
        title: "Базы знаний",
        items: [
          {
            id: "kb-rag",
            tile: <Tile size="md" tone="cite" icon="database" />,
            name: "Курсовая по RAG",
            sub: "14 источников",
            checked: true,
          },
          {
            id: "kb-gost",
            tile: <Tile size="md" tone="cite" icon="database" />,
            name: "Оформление по ГОСТ",
            sub: "9 источников",
            checked: true,
          },
        ],
      },
      {
        title: "Источники",
        items: [
          {
            id: "rag",
            tile: (
              <Tile size="md" tone="pdf" ext>
                PDF
              </Tile>
            ),
            name: "Систематический обзор RAG-систем.pdf",
            sub: "#препринт",
            checked: true,
          },
          {
            id: "method",
            tile: (
              <Tile size="md" tone="doc" ext>
                DOC
              </Tile>
            ),
            name: "Методика оценки качества поиска.docx",
            sub: "#методичка",
            checked: false,
          },
        ],
      },
    ],
    footerNote: "Выбрано: 2 базы, 1 источник + папка",
    onDone: noop,
  },
};

export const ChatSources: Story = {
  args: {
    ariaLabel: "Источники чата",
    searchPlaceholder: "База знаний или источник",
    onQueryChange: noop,
    tagFilters: ["#препринт", "#методичка", "#гост"],
    activeTag: "#препринт",
    onTagFilter: noop,
    sections: [
      {
        title: "Источники",
        items: [
          {
            id: "rag",
            tile: (
              <Tile size="md" tone="pdf" ext>
                PDF
              </Tile>
            ),
            name: "Систематический обзор RAG-систем.pdf",
            sub: "#препринт",
            checked: true,
          },
          {
            id: "exp",
            tile: (
              <Tile size="md" tone="xls" ext>
                XLS
              </Tile>
            ),
            name: "Результаты экспериментов.xlsx",
            sub: "#препринт",
            checked: false,
          },
        ],
      },
    ],
    footerNote: "Выбрано: 1 источник",
    onClear: noop,
    onDone: noop,
  },
};

export const MentionList: Story = {
  args: {
    variant: "mention",
    ariaLabel: "Источники",
    sections: [
      {
        title: "Источники",
        items: [
          {
            id: "gost",
            lead: "globe",
            leadTone: "web",
            name: (
              <>
                <b>ГОСТ</b> Р 7.0.100-2018
              </>
            ),
            meta: "Оформление по ГОСТ · #методичка",
          },
          {
            id: "arxiv",
            lead: "file-text",
            leadTone: "pdf",
            name: "Препринт arXiv 2409.01234",
            meta: "Курсовая по RAG · #препринт",
          },
        ],
      },
    ],
    kbdHints: [
      { key: "Enter", label: " вставить" },
      { key: "Esc", label: " закрыть" },
    ],
  },
};
