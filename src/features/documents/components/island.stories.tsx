import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import {
  IslandBar,
  IslandChip,
  IslandCounter,
  IslandDivider,
  IslandRoundButton,
  IslandTile,
} from "@/features/documents/components/island";

const meta = {
  title: "components/Island",
  component: IslandBar,
} satisfies Meta<typeof IslandBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Folder: Story = {
  args: { children: null },
  render: () => (
    <IslandBar>
      <IslandChip hasTile medium>
        <IslandTile letter="M" />
        ML-курсовая
      </IslandChip>
      <IslandDivider />
      <IslandChip>
        <Icon name="sources" size="md" className="text-cite" />
        <span className="text-cite">Теория</span>{" "}
        <span className="text-tag">#вуз/методичка</span>
        <Icon name="chevron-down" size="sm" />
      </IslandChip>
      <IslandChip hasTile>
        <IslandTile letter="А" tone="amber" />
        Аналитик литературы
        <Icon name="chevron-down" size="sm" />
      </IslandChip>
      <IslandRoundButton label="Ещё">
        <Icon name="ellipsis-vertical" size="md" />
      </IslandRoundButton>
    </IslandBar>
  ),
};

export const Source: Story = {
  args: { children: null },
  render: () => (
    <IslandBar>
      <IslandChip>
        <span className="inline-flex text-cite">
          <Icon name="sources" size="md" />
        </span>
        <span className="text-cite">Теория</span>{" "}
        <span className="text-tag">#rag +1</span>
        <Icon name="chevron-down" size="sm" />
      </IslandChip>
      <IslandDivider />
      <IslandRoundButton label="История версий">
        <Icon name="clock" size="md" />
      </IslandRoundButton>
      <IslandRoundButton label="Сохранить">
        <Icon name="save" size="md" />
      </IslandRoundButton>
      <IslandRoundButton label="Ещё">
        <Icon name="ellipsis-vertical" size="md" />
      </IslandRoundButton>
    </IslandBar>
  ),
};

export const Edits: Story = {
  args: { children: null },
  render: () => (
    <IslandBar>
      <IslandChip hasTile medium>
        <IslandTile letter="А" tone="amber" />
        Аналитик литературы
      </IslandChip>
      <IslandDivider />
      <IslandRoundButton label="Предыдущая">
        <Icon name="chevron-left" size="md" />
      </IslandRoundButton>
      <IslandCounter>1 из 3</IslandCounter>
      <IslandRoundButton label="Следующая">
        <Icon name="chevron-right" size="md" />
      </IslandRoundButton>
      <IslandRoundButton label="Без пометок">
        <Icon name="settings" size="md" />
      </IslandRoundButton>
      <IslandDivider />
      <IslandChip>Отклонить все</IslandChip>
      <IslandChip variant="ink">Принять все</IslandChip>
    </IslandBar>
  ),
};

export const AboveEdit: Story = {
  args: { children: null },
  render: () => (
    <IslandBar>
      <IslandRoundButton label="Принять" className="text-success">
        <Icon name="check" size="md" />
      </IslandRoundButton>
      <IslandRoundButton label="Отклонить" className="text-diff-del">
        <Icon name="close" size="md" />
      </IslandRoundButton>
    </IslandBar>
  ),
};
