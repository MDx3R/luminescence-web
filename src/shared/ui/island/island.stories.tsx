import type { Meta, StoryObj } from "@storybook/react-vite";

import { IconButton } from "@/components/ui/icon-button";
import { Tile } from "@/components/ui/tile";
import { Icon } from "@/shared/ui/icon";
import {
  Island,
  IslandChip,
  IslandDivider,
  IslandScope,
  IslandTag,
} from "@/shared/ui/island";

const meta = {
  title: "components/Island",
  component: Island,
} satisfies Meta<typeof Island>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Folder: Story = {
  render: () => (
    <Island aria-label="Контекст папки">
      <IslandChip tile strong>
        <Tile
          size={18}
          color="var(--accent-ink)"
          tint="var(--accent-tint)"
          className="inline-flex text-[length:var(--text-tile-sm)]!"
        >
          M
        </Tile>
        ML-курсовая
      </IslandChip>
      <IslandDivider />
      <IslandChip>
        <Icon name="database" size="md" className="text-cite" />
        <IslandScope>Курсовая по RAG</IslandScope>
        <IslandTag>#методичка</IslandTag>
      </IslandChip>
      <IslandChip tile>
        <Tile
          size={18}
          color="var(--amber)"
          tint="var(--amber-tint)"
          className="inline-flex text-[length:var(--text-tile-sm)]!"
        >
          А
        </Tile>
        Аналитик литературы
      </IslandChip>
      <IconButton
        size="sm"
        label="Настройки папки"
        className="size-[var(--seg-h)] rounded-pill"
      >
        <Icon name="sliders-horizontal" size="md" />
      </IconButton>
    </Island>
  ),
};

export const Source: Story = {
  render: () => (
    <Island aria-label="Действия с источником">
      <IslandChip>
        <Icon name="database" size="md" className="text-cite" />
        <IslandScope>Курсовая по RAG</IslandScope>
        <IslandTag>#rag +1</IslandTag>
        <Icon name="chevron-down" size="sm" />
      </IslandChip>
      <IslandDivider />
      <IconButton
        size="sm"
        label="История версий"
        className="size-[var(--seg-h)] rounded-pill"
      >
        <Icon name="clock" size="md" />
      </IconButton>
      <IconButton
        size="sm"
        label="Сохранить"
        className="size-[var(--seg-h)] rounded-pill"
      >
        <Icon name="save" size="md" />
      </IconButton>
      <IconButton
        size="sm"
        label="Ещё"
        className="size-[var(--seg-h)] rounded-pill"
      >
        <Icon name="ellipsis-vertical" size="md" />
      </IconButton>
    </Island>
  ),
};
