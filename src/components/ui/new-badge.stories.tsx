import type { Meta, StoryObj } from "@storybook/react-vite";

import { NewBadge } from "@/components/ui/new-badge";

const meta = {
  title: "components/ui/NewBadge",
  component: NewBadge,
} satisfies Meta<typeof NewBadge>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};
