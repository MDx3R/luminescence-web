import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { TooltipProvider } from "@/components/ui/tooltip";

function БезПодсказки(Story: () => ReactNode) {
  return (
    <TooltipProvider delay={60_000}>
      <style>{`[data-slot="tooltip-content"]{display:none !important}`}</style>
      <Story />
    </TooltipProvider>
  );
}

const meta = {
  title: "components/IconButton",
  component: IconButton,
  decorators: [БезПодсказки],
  args: {
    label: "Поиск",
    children: <Icon name="search" size="lg" />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};

export const Hover: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Поиск" }));
  },
};

export const Selected: Story = {
  args: { active: true },
};

export const Active: Story = {
  args: { active: true, "aria-pressed": true },
};

export const Focus: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Поиск" })).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Toolbar: Story = {
  args: { size: "lg" },
};

export const ToolbarHover: Story = {
  args: { size: "lg" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Поиск" }));
  },
};

export const ToolbarSelected: Story = {
  args: { size: "lg", active: true },
};

export const ToolbarActive: Story = {
  args: { size: "lg", active: true, "aria-pressed": true },
};

export const ToolbarFocus: Story = {
  args: { size: "lg" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Поиск" })).toHaveFocus();
  },
};

export const ToolbarDisabled: Story = {
  args: { size: "lg", disabled: true },
};
