import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const meta = {
  title: "components/ui/Field",
  component: Field,
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Filled: Story = {
  args: {
    label: "Название папки",
    htmlFor: "folder-name",
    className: "w-[320px]",
    children: <Input id="folder-name" defaultValue="ML-курсовая" />,
  },
};

export const Focus: Story = {
  args: {
    label: "Поиск",
    htmlFor: "folder-search",
    className: "w-[320px]",
    children: <Input id="folder-search" placeholder="Найти в папке" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Поиск" });
    await userEvent.click(field);
    await expect(field).toHaveFocus();
  },
};
