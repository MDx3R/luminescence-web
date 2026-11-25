import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";

const meta = {
  component: IconButton,
  args: {
    label: "Папки и чаты",
    children: <Icon name="folder" size="lg" />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Покой: Story = {};

export const Выбрано: Story = {
  args: { active: true },
};
