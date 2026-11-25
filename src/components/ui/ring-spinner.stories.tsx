import type { Meta, StoryObj } from "@storybook/react-vite";

import { RingSpinner } from "@/components/ui/ring-spinner";

const meta = {
  title: "components/ui/RingSpinner",
  component: RingSpinner,
  args: {
    label: "Работает",
    className: "size-[14px]",
  },
} satisfies Meta<typeof RingSpinner>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Обод и дорожка как в образце StatusIndicator; диаметр 14px в системе без токена. */
export const Running: Story = {};