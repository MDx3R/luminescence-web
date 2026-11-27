import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tile } from "@/components/ui/tile";

const meta = {
  title: "components/Popover",
  component: Popover,
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

const rows = [
  {
    letter: "А",
    name: "Аналитик",
    selected: true,
    color: "var(--accent-ink)",
    tint: "var(--accent-tint)",
  },
  {
    letter: "Р",
    name: "Редактор",
    selected: false,
    color: "var(--info)",
    tint: "var(--info-tint)",
  },
  {
    letter: "Н",
    name: "Научный руководитель",
    selected: false,
    color: "var(--cite)",
    tint: "var(--cite-tint)",
  },
];

export const ChatOrchestrator: Story = {
  render: () => (
    <div className="w-[var(--popover-w)]">
      <Popover>
        <PopoverTrigger
          aria-expanded="true"
          aria-label="Оркестратор Аналитик, сменить"
          className="inline-flex h-[var(--row-h)] w-full items-center gap-[var(--space-2)] rounded-[7px] bg-hover px-[var(--space-2)] text-left text-ui-row font-medium text-ink"
        >
          <Tile size={18} color="var(--accent-ink)" tint="var(--accent-tint)">
            А
          </Tile>
          <span className="min-w-0 flex-1 truncate">Аналитик</span>
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        </PopoverTrigger>
        <PopoverContent className="w-[var(--popover-w)] p-[var(--space-1)]">
          {rows.map((row) => (
            <div
              key={row.name}
              className={
                row.selected
                  ? "flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-selected px-[var(--space-2)] text-ui-row"
                  : "flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row"
              }
            >
              <Tile size={18} color={row.color} tint={row.tint}>
                {row.letter}
              </Tile>
              <span className="min-w-0 flex-1 truncate">{row.name}</span>
            </div>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  ),
};
