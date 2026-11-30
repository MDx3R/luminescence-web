import type { Meta, StoryObj } from "@storybook/react-vite";

import { PermissionView } from "@/features/chats/components/confirmation-card";

const meta = {
  title: "components/Permission",
  component: PermissionView,
  decorators: [
    (Story) => (
      <div className="w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PermissionView>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

export const Safe: Story = {
  args: {
    title: "Искать в интернете?",
    subtitle: "Запрос «RAG evaluation benchmark 2025–2026», откроет до 5 страниц.",
    icon: "web",
    allowLabel: "Разрешить",
    draft:
      "Искать только в открытых обзорах и не открывать страницы издательств, даже если они есть в выдаче",
    step: 0,
    total: 2,
    canPrev: false,
    canNext: true,
    onDraftChange: noop,
    onReject: noop,
    onAllow: noop,
  },
};

export const Dangerous: Story = {
  args: {
    title: "Удалить 2 файла из папки?",
    icon: "delete",
    danger: true,
    allowLabel: "Удалить",
    files: [
      {
        name: "Черновик введения (старый).md",
        meta: "изменён 12 сен",
        active: true,
      },
      {
        name: "Глава 2 — копия.md",
        meta: "изменён 3 окт",
      },
    ],
    draft: "",
    step: 1,
    total: 2,
    canPrev: true,
    canNext: false,
    onDraftChange: noop,
    onReject: noop,
    onAllow: noop,
  },
};
