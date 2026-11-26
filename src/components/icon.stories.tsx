import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";

const meta = {
  title: "components/Icon",
  component: Icon,
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Logo: Story = {
  args: { name: "logo-dot", size: "sm" },
};

export const Blob: Story = {
  args: { name: "quick-actions", size: "md" },
};
