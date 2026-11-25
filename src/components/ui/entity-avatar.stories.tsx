import type { Meta, StoryObj } from "@storybook/react-vite";

import { EntityAvatar } from "@/components/ui/entity-avatar";

const meta = {
  component: EntityAvatar,
  args: {
    initial: "А",
    color: "var(--accent-ink)",
    tint: "var(--accent-tint)",
    size: "2xs",
  },
} satisfies Meta<typeof EntityAvatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Агент: Story = {};

export const Папка: Story = {
  args: {
    initial: "М",
    color: "var(--info)",
    tint: "var(--info-tint)",
  },
};
