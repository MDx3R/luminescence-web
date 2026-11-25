import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Icon } from "@/components/icon";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const meta = {
  title: "components/ui/Tooltip",
  component: Tooltip,
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

function Кнопка() {
  return (
    <TooltipProvider delay={0}>
      <Tooltip>
        <TooltipTrigger
          type="button"
          aria-label="Комментарий"
          className="inline-flex size-[var(--control-sm)] items-center justify-center rounded-sm bg-hover text-ink"
        >
          <Icon name="comment" size="lg" />
        </TooltipTrigger>
        <TooltipContent>Комментарий</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export const Closed: Story = {
  render: () => <Кнопка />,
};

export const Open: Story = {
  render: () => <Кнопка />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Комментарий" }));
    await expect(within(document.body).getByRole("tooltip")).toBeVisible();
  },
};
