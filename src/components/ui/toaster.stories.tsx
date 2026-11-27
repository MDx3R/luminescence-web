import type { Meta, StoryObj } from "@storybook/react-vite";

import { Toast } from "@/components/ui/toaster";

const meta = {
  title: "components/Toast",
  component: Toast,
} satisfies Meta<typeof Toast>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ChatCreated: Story = {
  args: {
    text: "Чат создан в «Статья в журнал»",
  },
};

export const DocumentDeleted: Story = {
  args: {
    text: "Документ удалён",
    action: { label: "Отменить", onSelect: () => {} },
  },
};
