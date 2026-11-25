import type { Meta, StoryObj } from "@storybook/react-vite";

import { ToolbarDivider } from "@/components/ui/toolbar-divider";

const meta = {
  component: ToolbarDivider,
} satisfies Meta<typeof ToolbarDivider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Покой: Story = {
  render: () => (
    <div className="flex h-[var(--control-sm)] items-center">
      <ToolbarDivider />
    </div>
  ),
};
