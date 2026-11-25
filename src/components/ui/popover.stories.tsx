import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const meta = {
  title: "components/ui/Popover",
  component: Popover,
} satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

const rows = [
  {
    letter: "А",
    name: "Аналитик",
    selected: true,
    tile: "bg-accent-tint text-accent-ink",
  },
  {
    letter: "Р",
    name: "Редактор",
    selected: false,
    tile: "bg-info-tint text-info",
  },
  {
    letter: "Н",
    name: "Научный руководитель",
    selected: false,
    tile: "bg-cite-tint text-cite",
  },
];

function Строка({
  letter,
  name,
  selected,
  tile,
}: {
  letter: string;
  name: string;
  selected: boolean;
  tile: string;
}) {
  return (
    <div
      className={
        selected
          ? "flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-selected px-[var(--space-2)] text-ui-row"
          : "flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm px-[var(--space-2)] text-ui-row"
      }
    >
      <span
        className={cn(
          "inline-flex size-[var(--icon-lg)] items-center justify-center rounded-[var(--radius-check)] text-mono-sm font-semibold",
          tile
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1 truncate">{name}</span>
    </div>
  );
}

export const Closed: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger className="inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] rounded-sm bg-hover px-[var(--space-2)] text-ui-row">
        Аналитик
      </PopoverTrigger>
      <PopoverContent className="w-[var(--popover-w)] p-[var(--space-1)]">
        {rows.map((row) => (
          <Строка key={row.name} {...row} />
        ))}
      </PopoverContent>
    </Popover>
  ),
};

export const Open: Story = {
  render: () => (
    <div className="flex w-[var(--popover-w)] flex-col gap-[var(--space-2)]">
      <p className="text-ui-meta text-subtle">Оркестратор чата</p>
      <Popover open>
        <PopoverTrigger className="inline-flex h-[var(--row-h)] w-full items-center gap-[var(--space-2)] rounded-sm bg-hover px-[var(--space-2)] text-left text-ui-row font-medium">
          <span className="inline-flex size-[var(--icon-lg)] items-center justify-center rounded-[var(--radius-check)] bg-accent-tint text-mono-sm font-semibold text-accent-ink">
            А
          </span>
          <span className="min-w-0 flex-1">Аналитик</span>
          <Icon name="chevron-down" size="sm" className="text-subtle" />
        </PopoverTrigger>
        <PopoverContent className="w-[var(--popover-w)] p-[var(--space-1)]">
          {rows.map((row) => (
            <Строка key={row.name} {...row} />
          ))}
        </PopoverContent>
      </Popover>
    </div>
  ),
};
