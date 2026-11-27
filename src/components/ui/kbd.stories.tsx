import type { Meta, StoryObj } from "@storybook/react-vite";

import { Kbd } from "@/components/ui/kbd";

const meta = {
  title: "components/Kbd",
  component: Kbd,
} satisfies Meta<typeof Kbd>;

export default meta;

type Story = StoryObj<typeof meta>;

export const CtrlK: Story = {
  args: { children: "Ctrl + K" },
};

export const CtrlN: Story = {
  args: { children: "Ctrl + N" },
};

export const CtrlO: Story = {
  args: { children: "Ctrl + O" },
};

export const CtrlBackslash: Story = {
  args: { children: "Ctrl + \\" },
};

export const Esc: Story = {
  args: { children: "Esc" },
};

export const Backspace: Story = {
  args: { children: "Backspace" },
};
