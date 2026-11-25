import type { Meta, StoryObj } from "@storybook/react-vite";

import { StatusIndicator } from "@/components/ui/status-indicator";

const meta = {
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

export const ЖдётВас: Story = {
  args: { kind: "waiting", label: "Ждёт вас" },
};

export const Ошибка: Story = {
  args: { kind: "error", label: "Ошибка" },
};

export const Работает: Story = {
  args: { kind: "running", label: "Работает" },
};

export const Новое: Story = {
  args: { kind: "unread", label: "Новое" },
};
