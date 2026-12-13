import type { Meta, StoryObj } from "@storybook/react-vite";

import { ToolbarDivider } from "./toolbar-divider";

const meta = {
  title: "components/ToolbarDivider",
  component: ToolbarDivider,
} satisfies Meta<typeof ToolbarDivider>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};
