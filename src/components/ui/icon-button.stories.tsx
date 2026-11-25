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
  component: IconButton,
  decorators: [БезПодсказки],
  args: {
    label: "Поиск",
    children: <Icon name="search" size="lg" />,
  },
} satisfies Meta<typeof IconButton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Покой: Story = {};

export const Наведение: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Поиск" }));
  },
};

export const Выбрано: Story = {
  args: { active: true },
};

export const Фокус: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Поиск" })).toHaveFocus();
  },
};

export const Тулбар: Story = {
  args: { size: "lg" },
};

export const ТулбарВыбрано: Story = {
  args: { size: "lg", active: true },
};
