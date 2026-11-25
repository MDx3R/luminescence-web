import type { Meta, StoryObj } from "@storybook/react-vite";

import { HomeComposer } from "@/features/home/components/home-composer";

const meta = {
  title: "features/home/HomeComposer",
  component: HomeComposer,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof HomeComposer>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};