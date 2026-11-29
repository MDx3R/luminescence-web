import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Checkbox } from "@/components/ui/checkbox";

const meta = {
  title: "components/Checkbox",
  component: Checkbox,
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

export const Off: Story = {
  render: () => <Checkbox aria-label="Пункт" />,
};

export const Hover: Story = {
  render: () => <Checkbox aria-label="Пункт" />,
  play: hoverPlay,
};

export const Pressed: Story = {
  render: () => <Checkbox aria-label="Пункт" className="border-ink bg-hover" />,
};

export const Focus: Story = {
  render: () => <Checkbox aria-label="Пункт" />,
  play: focusPlay,
};

export const Disabled: Story = {
  render: () => <Checkbox aria-label="Пункт" disabled />,
};

export const On: Story = {
  render: () => <Checkbox aria-label="Пункт" defaultChecked />,
};

export const OnHover: Story = {
  render: () => <Checkbox aria-label="Пункт" defaultChecked />,
  play: hoverPlay,
};

export const OnPressed: Story = {
  render: () => (
    <Checkbox
      aria-label="Пункт"
      defaultChecked
      className="opacity-90 data-checked:border-accent-ink data-checked:bg-accent-ink"
    />
  ),
};

export const OnFocus: Story = {
  render: () => <Checkbox aria-label="Пункт" defaultChecked />,
  play: focusPlay,
};

export const OnDisabled: Story = {
  render: () => <Checkbox aria-label="Пункт" defaultChecked disabled />,
};

export const Mixed: Story = {
  render: () => <Checkbox aria-label="Пункт" indeterminate />,
};

export const MixedFocus: Story = {
  render: () => <Checkbox aria-label="Пункт" indeterminate />,
  play: focusPlay,
};

export const MixedDisabled: Story = {
  render: () => <Checkbox aria-label="Пункт" indeterminate disabled />,
};
