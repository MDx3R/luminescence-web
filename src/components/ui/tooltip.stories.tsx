import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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
  width,
  padRight,
}: {
  icon: IconName;
  label: string;
  tip: string;
  shortcut?: string;
  width: string;
  padRight?: boolean;
}) {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  return (
    <div
      ref={setPortalRoot}
      className={`relative flex h-[60px] flex-col items-center ${padRight ? "pr-px" : ""}`}
      style={{ width }}
    >
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger
            type="button"
            aria-label={label}
            className="inline-flex size-[var(--control-sm)] items-center justify-center rounded-sm bg-hover text-ink"
          >
            <Icon name={icon} size="lg" />
          </TooltipTrigger>
          <TooltipContent side="bottom" container={portalRoot}>
            <span>{tip}</span>
            {shortcut ? <Kbd tone="on-ink">{shortcut}</Kbd> : null}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

function makeHoverStory(
  icon: IconName,
  label: string,
  tip: string,
  width: string,
  shortcut?: string,
  padRight?: boolean
): Story {
  return {
    render: () => (
      <TooltipPreview
        icon={icon}
        label={label}
        tip={tip}
        width={width}
        shortcut={shortcut}
        padRight={padRight}
      />
    ),
    play: async ({ canvasElement }) => {
      const canvas = within(canvasElement);
      await userEvent.hover(canvas.getByRole("button", { name: label }));
      await expect(
        canvasElement.querySelector('[data-slot="tooltip-content"]')
      ).toBeVisible();
    },
  };
}

export const NewChat: Story = makeHoverStory(
  "pencil",
  "Новый чат",
  "Новый чат",
  "135px",
  "Ctrl + N",
  true
);

export const SwitchFolder: Story = makeHoverStory(
  "folder",
  "Сменить папку",
  "Сменить папку",
  "164px",
  "Ctrl + O"
);

export const Comment: Story = makeHoverStory(
  "comment",
  "Комментарий",
  "Комментарий",
  "99px"
);
