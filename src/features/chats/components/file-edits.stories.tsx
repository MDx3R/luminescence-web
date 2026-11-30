import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  FileEdits,
  SingleFileEdit,
} from "@/features/chats/components/file-edits";

const meta = {
  title: "components/FileEdits",
  component: FileEdits,
  decorators: [
    (Story) => (
      <div className="w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileEdits>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

export const InlineEdit: Story = {
  args: {
    edits: [],
    reverted: new Set(),
    onToggleRevert: noop,
  },
  render: () => (
    <SingleFileEdit
      title="Глава 1. Обзор литературы.md"
      added={12}
      removed={4}
      lines={[
        {
          sign: "-",
          text: "Модель генерирует ответ на основе общих знаний без проверки.",
        },
        {
          sign: "+",
          text: "Подход RAG дополняет модель поиском по индексированным источникам [1].",
        },
      ]}
      onNavigate={noop}
      onRevert={noop}
    />
  ),
};

export const PendingEdit: Story = {
  args: {
    edits: [],
    reverted: new Set(),
    onToggleRevert: noop,
  },
  render: () => (
    <SingleFileEdit
      title="Глава 2. Методика эксперимента.md"
      pending
      lines={[
        {
          sign: "-",
          text: "Выборка составила 40 запросов с ручной оценкой.",
        },
        {
          sign: "+",
          text: "Контрольная выборка включает 120 запросов по трём предметным областям [2].",
        },
      ]}
      onReject={noop}
      onAccept={noop}
    />
  ),
};

export const FolderChanges: Story = {
  args: {
    edits: [
      {
        id: "1",
        path: "Глава 1. Обзор литературы.md",
        target: "folder-document",
        added: 1,
        removed: 1,
        lines: [
          {
            sign: "-",
            text: "Статистическая значимость оценивалась визуально.",
          },
          {
            sign: "+",
            text: "Статистическая значимость подтверждена критерием Уилкоксона (p < 0,01).",
          },
        ],
      },
      {
        id: "2",
        path: "Таблица 1. Сравнение систем.md",
        target: "folder-document",
        added: 8,
        removed: 2,
        lines: [],
      },
      {
        id: "3",
        path: "Приложения.md",
        target: "folder-document",
        added: 2,
        removed: 0,
        lines: [],
      },
    ],
    reverted: new Set(["3"]),
    pendingIds: new Set(["1"]),
    onToggleRevert: noop,
    onRejectAll: noop,
    onAcceptAll: noop,
  },
};
