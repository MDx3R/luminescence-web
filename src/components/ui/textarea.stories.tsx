import type { Meta, StoryObj } from "@storybook/react-vite";

import { Textarea } from "@/components/ui/textarea";

const meta = {
  component: Textarea,
  args: {
    "aria-label": "Описание",
    className: "w-[320px]",
    defaultValue: "Коротко, зачем этот агент.",
  },
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Заполнено: Story = {};

export const Пусто: Story = {
  args: { defaultValue: undefined, placeholder: "Описание" },
};
