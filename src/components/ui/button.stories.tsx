import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "@/components/ui/button";

const meta = {
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Заливка: Story = {
  args: { variant: "primary", children: "Сохранить" },
};

export const Контур: Story = {
  args: { variant: "outline", children: "Не сейчас" },
};

export const Тихая: Story = {
  args: { variant: "ghost", children: "Отмена" },
};

export const Опасная: Story = {
  args: { variant: "danger", children: "Удалить" },
};

export const Наведение: Story = {
  args: { variant: "outline", children: "Наведение" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Наведение" }));
  },
};

export const Фокус: Story = {
  args: { variant: "primary", children: "Фокус" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Фокус" })).toHaveFocus();
  },
};
