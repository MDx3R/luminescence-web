import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Icon, type IconName } from "@/components/icon";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const meta = {
  title: "components/Tooltip",
  component: Tooltip,
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

function TooltipPreview({
  icon,
  label,
  tip,
  shortcut,
}: {
  icon: IconName;
  label: string;
  tip: string;
  shortcut?: string;
}) {
  return (
    <TooltipProvider delay={0}>
      <Tooltip>
        <TooltipTrigger
          type="button"
          aria-label={label}
          className="inline-flex size-[var(--control-sm)] items-center justify-center rounded-sm bg-hover text-ink"
        >
          <Icon name={icon} size="lg" />
        </TooltipTrigger>
        <TooltipContent side="bottom">
          <span>{tip}</span>
          {shortcut ? <Kbd tone="on-ink">{shortcut}</Kbd> : null}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function makeHoverStory(
  icon: IconName,
  label: string,
  tip: string,
  shortcut?: string
): Story {
  return {
    render: () => (
      <TooltipPreview icon={icon} label={label} tip={tip} shortcut={shortcut} />
    ),
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.hover(canvas.getByRole("button", { name: label }));
      await expect(
        document.body.querySelector('[data-slot="tooltip-content"]')
      ).toBeVisible();
    },
  };
}

export const NewChat: Story = makeHoverStory(
  "pencil",
  "Новый чат",
  "Новый чат",
  "Ctrl + N"
);

export const SwitchFolder: Story = makeHoverStory(
  "folder",
  "Сменить папку",
  "Сменить папку",
  "Ctrl + O"
);

export const Comment: Story = makeHoverStory(
  "comment",
  "Комментарий",
  "Комментарий"
);
