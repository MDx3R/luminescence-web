import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";

const meta = {
  title: "components/IconButton",
  component: IconButton,
  args: {
    label: "Поиск",
    tooltip: false,
    children: <Icon name="search" size="md" />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

const hoverPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.hover(canvas.getByRole("button", { name: "Поиск" }));
};

const focusPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  await expect(canvas.getByRole("button", { name: "Поиск" })).toHaveFocus();
};

export const Search: Story = {};

export const Hover: Story = {
  play: hoverPlay,
};

export const Pressed: Story = {
  args: { className: "bg-selected text-ink" },
};

export const Active: Story = {
  args: { active: true, "aria-pressed": true },
};

export const Focus: Story = {
  play: focusPlay,
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Toolbar: Story = {
  args: { size: "toolbar", children: <Icon name="search" size="lg" /> },
};

export const ToolbarHover: Story = {
  args: { size: "toolbar", children: <Icon name="search" size="lg" /> },
  play: hoverPlay,
};

export const ToolbarPressed: Story = {
  args: {
    size: "toolbar",
    children: <Icon name="search" size="lg" />,
    className: "bg-selected text-ink",
  },
};

export const ToolbarActive: Story = {
  args: {
    size: "toolbar",
    children: <Icon name="search" size="lg" />,
    active: true,
    "aria-pressed": true,
  },
};

export const ToolbarFocus: Story = {
  args: { size: "toolbar", children: <Icon name="search" size="lg" /> },
  play: focusPlay,
};

export const ToolbarDisabled: Story = {
  args: {
    size: "toolbar",
    children: <Icon name="search" size="lg" />,
    disabled: true,
  },
};

export const Sm: Story = {
  args: {
    size: "sm",
    label: "Закрыть",
    children: <Icon name="close" size="sm" />,
  },
};
