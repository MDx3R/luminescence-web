import type { Meta, StoryObj } from "@storybook/react-vite";

import { Toast } from "./toast";

const meta: Meta<typeof Toast> = {
  title: "components/Toast",
  component: Toast,
};

export default meta;
type Story = StoryObj<typeof Toast>;

export const ChatCreated: Story = {
  args: {
    tone: "ok",
    children: "Чат создан в «Статья в журнал»",
  },
};

export const DocumentDeleted: Story = {
  args: {
    tone: "no",
    actionLabel: "Отменить",
    onAction: () => undefined,
    children: "Документ удалён",
  },
};
