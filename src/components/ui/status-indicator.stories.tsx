import type { Meta, StoryObj } from "@storybook/react-vite";

import { StatusIndicator } from "@/components/ui/status-indicator";
import { StatusTime } from "@/components/ui/status-time";

const meta = {
  title: "components/StatusIndicator",
  component: StatusIndicator,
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

export const Paused: Story = {
  args: { kind: "paused", label: "Пауза" },
};

export const Done: Story = {
  args: { kind: "done", label: "Готово" },
  decorators: [
    (Story) => (
      <div className="flex h-6 items-center pb-1">
        <Story />
      </div>
    ),
  ],
};

type TimeStory = StoryObj<typeof StatusTime>;

export const Time: TimeStory = {
  render: (args) => <StatusTime {...args} />,
  args: { children: "12:40" },
};

export const TimeInRow: TimeStory = {
  render: (args) => <StatusTime {...args} />,
  args: { children: "12:40" },
};
