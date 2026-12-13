import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";

const meta = {
  title: "components/Icon",
  component: Icon,
  args: {
    name: "folder",
    size: "md",
    wrapped: true,
  },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Sm: Story = {
  args: { name: "chevron-right", size: "sm", wrapped: true },
};

export const Md: Story = {
  args: { name: "folder", size: "md", wrapped: true },
};

export const Lg: Story = {
  args: { name: "folder", size: "lg", wrapped: true },
};

export const Logo: Story = {
  args: { name: "logo-dot", size: "sm", wrapped: false },
};

export const Blob: Story = {
  args: { name: "quick-actions", size: "md", wrapped: false },
};
