import type { Meta, StoryObj } from "@storybook/react-vite";

import { FileEdits } from "./file-edits";

const noop = () => {};

const meta = {
  title: "components/FileEdits",
  component: FileEdits,
  decorators: [
    (Story) => (
      <div className="w-[var(--column-w)] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FileEdits>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InlineEdit: Story = {
  args: {
    variant: "inline",
    title: "Глава 1. Обзор литературы.md",
    add: 12,
    del: 4,
    lines: [
      {
        type: "del",
        text: "Модель генерирует ответ на основе общих знаний без проверки.",
      },
      {
        type: "add",
        text: "Подход RAG дополняет модель поиском по индексированным источникам [1].",
      },
    ],
    onGo: noop,
    onRevert: noop,
  },
};

export const PendingEdit: Story = {
  args: {
    variant: "inline",
    status: "wait",
    statusLabel: "Ждёт решения",
    title: "Глава 2. Методика эксперимента.md",
    lines: [
      {
        type: "del",
        text: "Выборка составила 40 запросов с ручной оценкой.",
      },
      {
        type: "add",
        text: "Контрольная выборка включает 120 запросов по трём предметным областям [2].",
      },
    ],
    onReject: noop,
    onAccept: noop,
  },
};

export const FolderChanges: Story = {
  args: {
    title: "Изменения в папке · 3 файла",
    onRejectAll: noop,
    onAcceptAll: noop,
    files: [
      {
        path: "Глава 2. Методика.md",
        add: 18,
        del: 4,
        open: true,
        onToggle: noop,
        onAccept: noop,
        onReject: noop,
        lines: [
          {
            type: "del",
            text: "Статистическая значимость оценивалась визуально.",
          },
          {
            type: "add",
            text: "Статистическая значимость подтверждена критерием Уилкоксона (p < 0,01).",
          },
        ],
      },
      {
        path: "Список литературы.md",
        add: 12,
        del: 3,
        state: "applied",
        open: false,
        onToggle: noop,
        onRevert: noop,
      },
      {
        path: "Введение.md",
        add: 6,
        del: 1,
        state: "reverted",
        open: false,
        onToggle: noop,
        onRevert: noop,
      },
    ],
  },
};
