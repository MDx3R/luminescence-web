import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { Permission } from "./permission";

const noop = () => {};

const meta = {
  title: "components/Permission",
  component: Permission,
  decorators: [
    (Story) => (
      <div className="w-[var(--column-w)] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Permission>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Safe: Story = {
  args: {
    label: "Нужно разрешение",
    step: 1,
    total: 2,
    onPrev: noop,
    onNext: noop,
    icon: <Tile size="md" tone="info" icon="globe" />,
    title: "Искать в интернете?",
    subtitle:
      "Запрос «RAG evaluation benchmark 2025–2026», откроет до 5 страниц.",
    noteValue:
      "Искать только в открытых обзорах и не открывать страницы издательств, даже если они есть в выдаче",
    onNoteChange: noop,
    onReject: noop,
    onAllow: noop,
  },
};

export const Dangerous: Story = {
  args: {
    label: "Нужно разрешение",
    step: 2,
    total: 2,
    onPrev: noop,
    onNext: noop,
    icon: <Tile size="md" tone="pdf" icon="trash-2" />,
    title: "Удалить 2 файла из папки?",
    danger: true,
    files: [
      {
        name: "Черновик введения (старый).md",
        meta: "изменён 12 сен",
        hover: true,
        onClick: noop,
      },
      {
        name: "Глава 2 — копия.md",
        meta: "изменён 3 окт",
        onClick: noop,
      },
    ],
    notePlaceholder: "Или скажите, что сделать иначе…",
    onReject: noop,
    onAllow: noop,
  },
};
