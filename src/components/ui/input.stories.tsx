import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Input } from "@/components/ui/input";

const meta = {
  title: "components/ui/Input",
  component: Input,
  args: { "aria-label": "Название папки" },
} satisfies Meta<typeof Input>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Filled: Story = {
  args: { defaultValue: "ML-курсовая", className: "w-[320px]" },
};

export const Empty: Story = {
  args: { placeholder: "Найти в папке", className: "w-[320px]" },
};

export const Focus: Story = {
  args: { placeholder: "Найти в папке", className: "w-[320px]" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Название папки" });
    await userEvent.click(field);
    await expect(field).toHaveFocus();
  },
};
