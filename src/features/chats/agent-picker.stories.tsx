import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";

const meta = {
  title: "features/chats/AgentPicker",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;

type Story = StoryObj;

/** Закрытый чип оркестратора на поле ввода. */
export const ChipRest: Story = {
  render: () => (
    <button
      type="button"
      className="inline-flex h-7 max-w-[220px] items-center gap-1.5 rounded-full pr-2 pl-[5px] text-ui-meta text-ink hover:bg-hover"
    >
      <EntityAvatar
        size="2xs"
        initial="У"
        color="#B45309"
        tint="#FDF0E1"
      />
      <span className="truncate">Универсальный</span>
      <Icon
        name="chevron-down"
        size="sm"
        className="shrink-0 text-subtle"
        aria-hidden
      />
    </button>
  ),
};

/** Открытый список AgentPicker: поиск, группа и выбранная строка. */
export const MenuOpen: Story = {
  render: () => (
    <div className="w-80 overflow-hidden rounded-lg border border-line-strong bg-surface shadow-pop">
      <div className="flex h-10 items-center gap-2 border-b border-line px-3">
        <Icon name="search" size="md" className="shrink-0 text-subtle" />
        <span className="text-sm text-faint">Найти агента</span>
      </div>
      <div className="px-1.5 py-1">
        <p className="px-2 py-2.5 text-ui-meta text-faint">Недавние</p>
        <MenuRow
          initial="У"
          name="Универсальный"
          role="исследователь"
          selected
        />
        <MenuRow initial="М" name="Методолог" role="ассистент" />
      </div>
    </div>
  ),
};

function MenuRow({
  initial,
  name,
  role,
  selected = false,
}: {
  initial: string;
  name: string;
  role: string;
  selected?: boolean;
}) {
  return (
    <div
      className={
        selected
          ? "flex h-[var(--row-h)] items-center gap-2 rounded-md bg-selected px-2"
          : "flex h-[var(--row-h)] items-center gap-2 rounded-md px-2 hover:bg-hover"
      }
    >
      <EntityAvatar
        size="2xs"
        initial={initial}
        color="#B45309"
        tint="#FDF0E1"
      />
      <div className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-ink">
          {name}
        </span>
        <span className="block truncate text-ui-meta text-subtle">{role}</span>
      </div>
      {selected && (
        <Icon name="check" size="md" className="text-accent-ink" aria-hidden />
      )}
    </div>
  );
}