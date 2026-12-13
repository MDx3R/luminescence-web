import type { Meta, StoryObj } from "@storybook/react-vite";

import { StatusIndicator } from "./status-indicator";

const meta = {
  title: "components/StatusIndicator",
  component: StatusIndicator,
} satisfies Meta<typeof StatusIndicator>;

export default meta;

type Story = StoryObj<typeof meta>;

export const New: Story = {
  args: { status: "new" },
};

export const Waiting: Story = {
  args: { status: "waiting" },
};

export const Working: Story = {
  args: { status: "working" },
};

export const Done: Story = {
  args: { status: "done" },
};

export const Error: Story = {
  args: { status: "error" },
};

export const Paused: Story = {
  args: { status: "paused" },
};

export const Time: Story = {
  args: { status: "time", time: "12:40" },
};

export const DotWait: Story = {
  args: { status: "dot-wait", decorative: true },
};

export const DotUnread: Story = {
  args: { status: "dot-unread", decorative: true },
};

export const DotAccent: Story = {
  args: { status: "dot-accent", decorative: true },
};

export const DotWaitRing: Story = {
  args: { status: "dot-wait-ring", decorative: true },
};
