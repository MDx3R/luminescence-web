import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { SegmentedControl } from "@/components/ui/segmented-control";

const meta = {
  title: "components/SegmentedControl",
  component: SegmentedControl,
} satisfies Meta<typeof SegmentedControl>;

export default meta;

type Story = StoryObj<typeof meta>;

const sourceIconOptions = [
  { value: "all", label: "Все", icon: "layout-grid" },
  { value: "files", label: "Файлы", icon: "document" },
  { value: "links", label: "Ссылки", icon: "globe" },
  { value: "saved", label: "Сохранённые", icon: "bookmark" },
] as const;

const sourceLabelOptions = [
  { value: "all", label: "Все" },
  { value: "files", label: "Файлы" },
  { value: "links", label: "Ссылки" },
  { value: "saved", label: "Сохранённые" },
] as const;

export const SourceType: Story = {
  args: {
    label: "Тип источника",
    className: "w-[280px]",
    value: "all",
    onValueChange: () => {},
    options: sourceIconOptions,
    disableTooltip: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(
      canvas.getByRole("button", { name: "Сохранённые" })
    ).toHaveFocus();
  },
};

export const SourceTypeLabels: Story = {
  args: {
    label: "Тип источника, подписи",
    className: "mt-[var(--space-3)] w-[420px]",
    value: "all",
    onValueChange: () => {},
    options: sourceLabelOptions,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(
      canvas.getByRole("button", { name: "Сохранённые" })
    ).toHaveFocus();
  },
};

export const ReasoningDepth: Story = {
  args: {
    label: "Глубина рассуждений",
    className: "w-[420px]",
    value: "flex",
    onValueChange: () => {},
    options: [
      { value: "flex", label: "Гибкая" },
      { value: "low", label: "Низкая", disabled: true },
      { value: "mid", label: "Средняя", disabled: true },
      { value: "high", label: "Высокая", disabled: true },
    ],
  },
};

export const LongHistory: Story = {
  args: {
    label: "Длинная история",
    className: "w-[420px]",
    value: "compress",
    onValueChange: () => {},
    options: [
      { value: "compress", label: "Сжимать" },
      { value: "window", label: "Окно" },
    ],
  },
};

export const Hover: Story = {
  args: {
    label: "Состояние наведения",
    className: "w-[110px]",
    value: "none",
    onValueChange: () => {},
    options: [{ value: "files", label: "Файлы" }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Файлы" }));
  },
};

export const Focus: Story = {
  args: {
    label: "Состояние фокуса",
    className: "w-[110px]",
    value: "none",
    onValueChange: () => {},
    options: [{ value: "links", label: "Ссылки" }],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Ссылки" })).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: {
    label: "Отключённый сегмент",
    className: "w-[110px]",
    value: "none",
    onValueChange: () => {},
    options: [{ value: "archive", label: "Архив", disabled: true }],
  },
};
