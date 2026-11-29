import type { Meta, StoryObj } from "@storybook/react-vite";

import { Chip } from "@/components/ui/chip";

const meta = {
  title: "components/Chip",
  component: Chip,
} satisfies Meta<typeof Chip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Scope: Story = {
  args: {
    variant: "scope",
    badge: "С",
    dismissLabel: "Искать везде",
    children: "Статья в журнал",
  },
};

export const Mention: Story = {
  args: {
    variant: "mention",
    children: "@Рецензент",
  },
};
