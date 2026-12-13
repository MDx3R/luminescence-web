import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Switch } from "@/shared/ui/switch";

const meta = {
  title: "components/Switch",
  component: Switch,
  args: {
    label: "Пункт",
  },
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

const hoverPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.hover(canvas.getByRole("switch"));
};

const focusPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  await expect(canvas.getByRole("switch")).toHaveFocus();
};

export const Off: Story = {};

export const On: Story = {
  args: { defaultChecked: true },
};

export const Hover: Story = {
  play: hoverPlay,
};

export const OnHover: Story = {
  args: { defaultChecked: true },
  play: hoverPlay,
};

export const Pressed: Story = {
  args: { className: "bg-scroll" },
};

export const OnPressed: Story = {
  args: {
    defaultChecked: true,
    className: "opacity-90 data-checked:bg-accent-ink",
  },
};

export const Focus: Story = {
  play: focusPlay,
};

export const OnFocus: Story = {
  args: { defaultChecked: true },
  play: focusPlay,
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const OnDisabled: Story = {
  args: { defaultChecked: true, disabled: true },
};
