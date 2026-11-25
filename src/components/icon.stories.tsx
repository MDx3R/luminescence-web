import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";

const meta = {
  component: Icon,
  args: { name: "folder", size: "md" },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Строка: Story = {};

export const Действие: Story = {
  args: { name: "settings", size: "lg" },
};

export const Шеврон: Story = {
  args: { name: "chevron-down", size: "sm" },
};

export const Логотип: Story = {
  args: { name: "logo-dot", size: "sm" },
};

export const Клякса: Story = {
  args: { name: "quick-actions", size: "md" },
};

export const СИменем: Story = {
  args: { name: "search", size: "md", label: "Поиск" },
};
