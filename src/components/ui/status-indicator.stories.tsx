import type { Meta, StoryObj } from "@storybook/react-vite";

import { StatusIndicator } from "@/components/ui/status-indicator";

const meta = {
  title: "components/ui/StatusIndicator",
  component: StatusIndicator,
  decorators: [
    (Story) => (
      <div className="flex items-center gap-4 p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StatusIndicator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Waiting: Story = {
  args: { kind: "waiting", label: "Ждёт вас" },
};

export const Error: Story = {
  args: { kind: "error", label: "Ошибка" },
};

export const Running: Story = {
  args: { kind: "running", label: "Работает" },
};

export const New: Story = {
  args: { kind: "unread", label: "Новое" },
};
