import type { Meta, StoryObj } from "@storybook/react-vite";

import { TooltipSurface } from "./tooltip";

const meta: Meta<typeof TooltipSurface> = {
  title: "components/Tooltip",
  component: TooltipSurface,
};

export default meta;
type Story = StoryObj<typeof TooltipSurface>;

export const Text: Story = {
  args: {
    children: "Комментарий",
  },
};

export const Shortcut: Story = {
  args: {
    children: "Новый чат",
    shortcut: "Ctrl + N",
  },
};
