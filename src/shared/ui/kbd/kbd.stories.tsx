import type { Meta, StoryObj } from "@storybook/react-vite";

import { Kbd } from "./kbd";

const meta = {
  title: "components/Kbd",
  component: Kbd,
} satisfies Meta<typeof Kbd>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: { children: "Esc" },
};

export const Combo: Story = {
  args: { children: "Ctrl + K" },
};
