import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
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
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    if (!container) return;
    const syncSize = () => {
      const content = container.querySelector('[data-slot="tooltip-content"]');
      if (!content) return;
      const rect = content.getBoundingClientRect();
      const trigger = container.querySelector('[data-slot="tooltip-trigger"]');
      const triggerH = trigger
        ? trigger.getBoundingClientRect().height
        : 30;
      setBoxSize({
        w: rect.width,
        h: triggerH + 6 + rect.height,
      });
    };
    syncSize();
    const observer = new MutationObserver(syncSize);
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [container]);

  return (
    <div
      ref={setContainer}
      className="relative flex flex-col items-center"
      style={
        boxSize
          ? { minWidth: `${boxSize.w}px`, minHeight: `${boxSize.h}px` }
          : undefined
      }
    >
      <TooltipProvider delay={0}>
        <Tooltip open={open} onOpenChange={setOpen}>
          <TooltipTrigger
            type="button"
            aria-label={label}
            className="inline-flex size-[var(--control-sm)] items-center justify-center rounded-sm bg-hover text-ink"
          >
            <Icon name={icon} size="lg" />
          </TooltipTrigger>
          <TooltipContent side="bottom" container={container}>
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
