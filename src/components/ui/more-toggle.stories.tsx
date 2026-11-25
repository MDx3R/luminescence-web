import type { Meta, StoryObj } from "@storybook/react-vite";

import { MoreToggle } from "@/components/ui/more-toggle";

const meta = {
  title: "components/ui/MoreToggle",
  component: MoreToggle,
  args: { hidden: 3, open: false, onToggle: () => {} },
} satisfies Meta<typeof MoreToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  args: { open: true },
};
