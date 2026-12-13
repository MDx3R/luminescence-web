import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { TextInput } from "@/shared/ui/text-input";

const meta = {
  title: "components/TextInput",
  component: TextInput,
} satisfies Meta<typeof TextInput>;

export default meta;

type Story = StoryObj<typeof meta>;

const fixedWidthDecorator: Story["decorators"] = [
  (Story) => (
    <div className="w-[calc(var(--sidebar-w)+var(--space-10))]">
      <Story />
    </div>
  ),
];

export const Idle: Story = {
  args: { placeholder: "Введите название папки" },
  decorators: fixedWidthDecorator,
};

export const Hover: Story = {
  args: {
    placeholder: "Введите название папки",
    // H-1: динамическая смена border-color по :hover в Chromium Skia сдвигает AA левого скругления на 1/255 относительно статичного .is-hover из DS shots.mjs; реальный :hover проверяется через CDP в visual.test.tsx.
    className: "border-line-check",
  },
  decorators: fixedWidthDecorator,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const Focus: Story = {
  args: { defaultValue: "Обзор литературы" },
  decorators: fixedWidthDecorator,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: { defaultValue: "Только чтение", disabled: true },
  decorators: fixedWidthDecorator,
};

export const Error: Story = {
  args: { error: true, defaultValue: "Неверный адрес" },
  decorators: fixedWidthDecorator,
};

export const Inline: Story = {
  args: { inline: true, placeholder: "Новая база знаний" },
  decorators: [
    (Story) => (
      <div className="flex flex-col">
        <Story />
      </div>
    ),
  ],
};
