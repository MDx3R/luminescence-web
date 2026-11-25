import type { Meta, StoryObj } from "@storybook/react-vite";

import { NewBadge } from "@/components/ui/new-badge";

const meta = {
  component: NewBadge,
} satisfies Meta<typeof NewBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Покой: Story = {};
