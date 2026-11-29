import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Radio, RadioGroup } from "@/components/ui/radio";

const meta = {
  title: "components/Radio",
  component: Radio,
  args: { value: "a" },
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
  render: () => (
    <RadioGroup aria-label="Вариант" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
};

export const Hover: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
  play: hoverPlay,
};

export const Pressed: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" className="contents">
      <Radio
        value="a"
        aria-label="Вариант"
        className="border-ink bg-hover"
      />
    </RadioGroup>
  ),
};

export const Focus: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
  play: focusPlay,
};

export const Disabled: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" className="contents">
      <Radio value="a" aria-label="Вариант" disabled />
    </RadioGroup>
  ),
};

export const Selected: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
};

export const SelectedHover: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
  play: hoverPlay,
};

export const SelectedFocus: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a" className="contents">
      <Radio value="a" aria-label="Вариант" />
    </RadioGroup>
  ),
  play: focusPlay,
};

export const SelectedDisabled: Story = {
  render: () => (
    <RadioGroup aria-label="Вариант" defaultValue="a" className="contents">
      <Radio value="a" aria-label="Вариант" disabled />
    </RadioGroup>
  ),
};
