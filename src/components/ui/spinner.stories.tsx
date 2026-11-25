import type { Meta, StoryObj } from "@storybook/react-vite";

import { Spinner } from "@/components/ui/spinner";

const meta = {
  title: "components/ui/Spinner",
  component: Spinner,
  args: { label: "Выполняется", className: "text-accent" },
} satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};
