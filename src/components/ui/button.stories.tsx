import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "@/components/ui/button";

const meta = {
  title: "components/ui/Button",
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: "primary", children: "Сохранить" },
};

export const Outline: Story = {
  args: { variant: "outline", children: "Не сейчас" },
};

export const Ghost: Story = {
  args: { variant: "ghost", children: "Отмена" },
};

export const Danger: Story = {
  args: { variant: "danger", children: "Удалить" },
};

export const Hover: Story = {
  args: { variant: "outline", children: "Наведение" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Наведение" }));
  },
};

export const Focus: Story = {
  args: { variant: "primary", children: "Фокус" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Фокус" })).toHaveFocus();
  },
};
