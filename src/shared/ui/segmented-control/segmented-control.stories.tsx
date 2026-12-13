import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { SegmentedControl } from "@/shared/ui/segmented-control";

const noop = () => {};

const meta = {
  title: "components/SegmentedControl",
  component: SegmentedControl,
} satisfies Meta<typeof SegmentedControl>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: "Тип источника",
    value: "all",
    onValueChange: noop,
    options: [
      { value: "all", label: "Все" },
      { value: "files", label: "Файлы" },
      { value: "links", label: "Ссылки" },
      { value: "saved", label: "Сохранённые" },
    ],
    className: "w-[calc(var(--panel-w)+var(--space-10))]",
  },
};

export const WithIcons: Story = {
  args: {
    label: "Тип источника, иконки",
    value: "all",
    onValueChange: noop,
    disableTooltip: true,
    options: [
      { value: "all", label: "Все", icon: "layout-grid" },
      { value: "files", label: "Файлы", icon: "document" },
      { value: "links", label: "Ссылки", icon: "globe" },
      { value: "saved", label: "Сохранённые", icon: "bookmark" },
    ],
    className: "w-[var(--sidebar-w)]",
  },
};

export const Hover: Story = {
  args: {
    label: "Состояние наведения",
    onValueChange: noop,
    options: [{ value: "files", label: "Файлы" }],
    className: "w-[calc(var(--space-10)*2+var(--control-sm))]",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Файлы" }));
  },
};

export const Focus: Story = {
  args: {
    label: "Состояние фокуса",
    onValueChange: noop,
    options: [{ value: "links", label: "Ссылки" }],
    className: "w-[calc(var(--space-10)*2+var(--control-sm))]",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Ссылки" })).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: {
    label: "Отключено",
    onValueChange: noop,
    options: [{ value: "archive", label: "Архив", disabled: true }],
    className: "w-[calc(var(--space-10)*2+var(--control-sm))]",
  },
};
