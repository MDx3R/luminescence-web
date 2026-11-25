import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { userEvent, within } from "storybook/test";

import { SegmentedControl } from "@/components/ui/segmented-control";

const meta = {
  title: "components/ui/SegmentedControl",
  component: SegmentedControl,
} satisfies Meta<typeof SegmentedControl>;

export default meta;

type Story = StoryObj<typeof meta>;

const sourceOptions = [
  { value: "all", label: "Все" },
  { value: "files", label: "Файлы" },
  { value: "links", label: "Ссылки" },
  { value: "saved", label: "Сохранённые" },
] as const;

function Дорожка({
  value,
  onValueChange,
}: {
  value: (typeof sourceOptions)[number]["value"];
  onValueChange: (value: (typeof sourceOptions)[number]["value"]) => void;
}) {
  return (
    <SegmentedControl
      label="Тип источника, подписи"
      className="w-[420px]"
      options={sourceOptions}
      value={value}
      onValueChange={onValueChange}
    />
  );
}

export const Selected: Story = {
  args: {
    label: "Тип источника, подписи",
    className: "w-[420px]",
    options: sourceOptions,
    value: "all",
    onValueChange: () => {},
  },
};

function HoverTrack() {
  const [value, setValue] =
    useState<(typeof sourceOptions)[number]["value"]>("all");
  return <Дорожка value={value} onValueChange={setValue} />;
}

export const Hover: Story = {
  args: {
    label: "Тип источника, подписи",
    className: "w-[420px]",
    options: sourceOptions,
    value: "all",
    onValueChange: () => {},
  },
  render: () => <HoverTrack />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Файлы" }));
  },
};

export const Disabled: Story = {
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

export const Icons: Story = {
  args: {
    label: "Тип источника",
    className: "w-[280px]",
    value: "all",
    onValueChange: () => {},
    options: [
      { value: "all", label: "Все", icon: "layout-grid" },
      { value: "files", label: "Файлы", icon: "file-text" },
      { value: "links", label: "Ссылки", icon: "globe" },
      { value: "saved", label: "Сохранённые", icon: "bookmark" },
    ],
  },
};
