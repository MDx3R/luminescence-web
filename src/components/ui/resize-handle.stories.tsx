import type { Meta, StoryObj } from "@storybook/react-vite";
import { Group, Panel } from "react-resizable-panels";

import { ResizeHandle } from "@/components/ui/resize-handle";

const meta = {
  title: "components/ui/ResizeHandle",
  component: ResizeHandle,
} satisfies Meta<typeof ResizeHandle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {
  render: () => (
    <Group orientation="horizontal" className="h-[var(--row-h)] w-[240px]">
      <Panel />
      <ResizeHandle />
      <Panel />
    </Group>
  ),
};
