import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Checkbox } from "@/shared/ui/checkbox";

const meta = {
  title: "components/Checkbox",
  component: Checkbox,
  args: {
    label: "Пункт",
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

const hoverPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.hover(canvas.getByRole("checkbox"));
};

const focusPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  await expect(canvas.getByRole("checkbox")).toHaveFocus();
};

export const Off: Story = {};

export const Hover: Story = {
  play: hoverPlay,
};

export const Pressed: Story = {
  args: { className: "border-ink bg-hover" },
};

export const Focus: Story = {
  play: focusPlay,
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const On: Story = {
  args: { defaultChecked: true },
};

export const OnHover: Story = {
  args: { defaultChecked: true },
  play: hoverPlay,
};

export const OnPressed: Story = {
  args: {
    defaultChecked: true,
    className:
      "opacity-90 data-checked:border-accent-ink data-checked:bg-accent-ink",
  },
};

export const OnFocus: Story = {
  args: { defaultChecked: true },
  play: focusPlay,
};

export const OnDisabled: Story = {
  args: { defaultChecked: true, disabled: true },
};

export const Mixed: Story = {
  args: { indeterminate: true },
};

export const MixedFocus: Story = {
  args: { indeterminate: true },
  play: focusPlay,
};

export const MixedDisabled: Story = {
  args: { indeterminate: true, disabled: true },
};
