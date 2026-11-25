import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const meta = {
  component: Tooltip,
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Закрыто: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger type="button">Папки</TooltipTrigger>
      <TooltipContent>Папки и чаты</TooltipContent>
    </Tooltip>
  ),
};

export const Открыто: Story = {
  render: () => (
    <TooltipProvider delay={0}>
      <Tooltip>
        <TooltipTrigger type="button">Папки</TooltipTrigger>
        <TooltipContent>Папки и чаты</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Папки" }));
    await expect(within(document.body).getByRole("tooltip")).toBeVisible();
  },
};
