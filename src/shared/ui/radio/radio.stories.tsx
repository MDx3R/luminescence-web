import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Radio, RadioGroup } from "@/shared/ui/radio";

const meta = {
  title: "components/Radio",
  component: Radio,
} satisfies Meta<typeof Radio>;

export default meta;

type Story = StoryObj<typeof meta>;

const hoverPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.hover(canvas.getByRole("radio"));
};

const focusPlay: Story["play"] = async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  await expect(canvas.getByRole("radio")).toHaveFocus();
};

export const Idle: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
};

export const Selected: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
};

export const Hover: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
  play: hoverPlay,
};

export const SelectedHover: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
  play: hoverPlay,
};

export const Pressed: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант">
      <Radio value="a" label="Вариант" className="border-ink bg-hover" />
    </RadioGroup>
  ),
};

export const Focus: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
  play: focusPlay,
};

export const SelectedFocus: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a">
      <Radio value="a" label="Вариант" />
    </RadioGroup>
  ),
  play: focusPlay,
};

export const Disabled: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант">
      <Radio value="a" label="Вариант" disabled />
    </RadioGroup>
  ),
};

export const SelectedDisabled: Story = {
  args: { value: "a" },
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a">
      <Radio value="a" label="Вариант" disabled />
    </RadioGroup>
  ),
};
