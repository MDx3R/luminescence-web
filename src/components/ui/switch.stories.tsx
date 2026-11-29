import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Switch } from "@/components/ui/switch";

const meta = {
  title: "components/Switch",
  component: Switch,
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Off: Story = {
  render: () => <Switch aria-label="Переключатель" />,
};

export const On: Story = {
  render: () => <Switch aria-label="Переключатель" defaultChecked />,
};

export const Hover: Story = {
  render: () => <Switch aria-label="Переключатель" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("switch"));
  },
};

export const OnHover: Story = {
  render: () => <Switch aria-label="Переключатель" defaultChecked />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("switch"));
  },
};

export const Pressed: Story = {
  render: () => <Switch aria-label="Переключатель" className="bg-scroll" />,
};

export const OnPressed: Story = {
  render: () => <Switch aria-label="Переключатель" defaultChecked />,
};

export const Focus: Story = {
  render: () => <Switch aria-label="Переключатель" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("switch")).toHaveFocus();
  },
};

export const OnFocus: Story = {
  render: () => <Switch aria-label="Переключатель" defaultChecked />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("switch")).toHaveFocus();
  },
};

export const Disabled: Story = {
  render: () => <Switch aria-label="Переключатель" disabled />,
};

export const OnDisabled: Story = {
  render: () => <Switch aria-label="Переключатель" defaultChecked disabled />,
};
