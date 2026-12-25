import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Rail, RailDot } from "@/shared/ui/rail";
import { Tile } from "@/shared/ui/tile";

const meta = {
  title: "components/Rail",
  component: Rail,
} satisfies Meta<typeof Rail>;

export default meta;

type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Rail variant="card" aria-label="Разделы">
      <IconButton
        size="toolbar"
        label="Папки и чаты"
        tooltip={false}
        active
        aria-pressed
      >
        <Icon name="folder" size="lg" />
      </IconButton>
      <IconButton size="toolbar" label="Мои агенты" tooltip={false}>
        <Icon name="circle-user" size="lg" />
      </IconButton>
      <IconButton size="toolbar" label="Библиотека" tooltip={false}>
        <Icon name="book" size="lg" />
      </IconButton>
      <IconButton size="toolbar" label="Источники" tooltip={false}>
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
      <IconButton size="toolbar" label="Папки и чаты" tooltip={false}>
        <Icon name="folder" size="lg" />
        <RailDot />
      </IconButton>
      <IconButton size="toolbar" label="Настройки" tooltip={false}>
        <Icon name="settings" size="lg" />
      </IconButton>
      <IconButton size="toolbar" label="Аккаунт" tooltip={false}>
        <Tile
          size="sm"
          color="var(--muted)"
          tint="var(--selected)"
          className="size-[var(--control-sm)] rounded-pill text-[length:var(--text-xs)]"
        >
          Д
        </Tile>
      </IconButton>
    </Rail>
  ),
};
