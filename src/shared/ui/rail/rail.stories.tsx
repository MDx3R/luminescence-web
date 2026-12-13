import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";

import { IconButton } from "@/components/ui/icon-button";
import { Tile } from "@/components/ui/tile";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Icon } from "@/shared/ui/icon";
import { Rail, RailDot } from "@/shared/ui/rail";

function WithoutTooltip(Story: () => ReactNode) {
  return (
    <TooltipProvider delay={60_000}>
      <style>{`[data-slot="tooltip-content"]{display:none !important}`}</style>
      <Story />
    </TooltipProvider>
  );
}

const meta = {
  title: "components/Rail",
  component: Rail,
  decorators: [WithoutTooltip],
} satisfies Meta<typeof Rail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rail variant="card" aria-label="Разделы">
      <IconButton size="lg" label="Папки и чаты" active aria-pressed>
        <Icon name="folder" size="lg" />
      </IconButton>
      <IconButton size="lg" label="Мои агенты">
        <Icon name="circle-user" size="lg" />
      </IconButton>
      <IconButton size="lg" label="Библиотека">
        <Icon name="book" size="lg" />
      </IconButton>
      <IconButton
        size="lg"
        label="Источники"
        className="focus-visible:bg-transparent focus-visible:text-muted"
      >
        <Icon name="sources" size="lg" />
      </IconButton>
    </Rail>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name: "Мои агенты" }));
    const sources = canvas.getByRole("button", { name: "Источники" });
    sources.focus();
    await expect(sources).toHaveFocus();
  },
};

export const Bottom: Story = {
  render: () => (
    <Rail variant="card" aria-label="Нижние действия">
      <IconButton size="lg" label="Папки и чаты">
        <Icon name="folder" size="lg" />
        <RailDot />
      </IconButton>
      <IconButton size="lg" label="Настройки">
        <Icon name="settings" size="lg" />
      </IconButton>
      <IconButton size="lg" label="Аккаунт">
        <Tile
          size={20}
          color="var(--muted)"
          tint="var(--selected)"
          className="rounded-pill"
        >
          Д
        </Tile>
      </IconButton>
    </Rail>
  ),
};
