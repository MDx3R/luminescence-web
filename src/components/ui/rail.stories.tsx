import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect, userEvent, within } from "storybook/test";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Rail } from "@/components/ui/rail";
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
  title: "components/Rail",
  component: Rail,
  decorators: [БезПодсказки],
} satisfies Meta<typeof Rail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rail variant="card" aria-label="Разделы">
      <IconButton label="Папки и чаты" active aria-pressed>
        <Icon name="folder" size="lg" />
      </IconButton>
      <IconButton label="Мои агенты">
        <Icon name="circle-user" size="lg" />
      </IconButton>
      <IconButton label="Библиотека">
        <Icon name="book" size="lg" />
      </IconButton>
      <IconButton label="Источники">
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
    <Rail variant="card" aria-label="Нижняя панель">
      <IconButton label="Папки и чаты" size="lg">
        <Icon name="folder" size="lg" />
        <span
          className="absolute top-[var(--space-1)] right-[var(--space-1)] size-[var(--space-1-5)] rounded-full bg-wait shadow-[0_0_0_2px_var(--rail)]"
          aria-hidden="true"
        />
      </IconButton>
      <IconButton label="Настройки" size="lg">
        <Icon name="settings" size="lg" />
      </IconButton>
      <IconButton label="Аккаунт" size="lg">
        <span
          className="inline-flex size-[var(--space-6)] items-center justify-center rounded-full bg-selected text-[11px] font-semibold text-muted"
          aria-hidden="true"
        >
          Д
        </span>
      </IconButton>
    </Rail>
  ),
};
