import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";

const meta = {
  title: "components/Icon",
  component: Icon,
  args: { name: "folder", size: "md" },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Row: Story = {};

export const Action: Story = {
  args: { name: "settings", size: "lg" },
};

export const Chevron: Story = {
  args: { name: "chevron-down", size: "sm" },
};

export const Logo: Story = {
  args: { name: "logo-dot", size: "sm" },
};

export const Blob: Story = {
  args: { name: "quick-actions", size: "md" },
};

export const WithName: Story = {
  args: { name: "search", size: "md", label: "Поиск" },
};
