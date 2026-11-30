import type { Meta, StoryObj } from "@storybook/react-vite";

import { ListRow, ListSection } from "@/components/ui/list-row";

const meta = {
  title: "components/ListRow",
  component: ListRow,
} satisfies Meta<typeof ListRow>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

export const Pinned: Story = {
  args: {
    icon: "chat",
    title: "Идеи для методологии",
  },
  render: () => (
    <div className="box-content w-[var(--sidebar-w)] rounded-md bg-rail p-[var(--space-1-5)]">
      <ListSection>Закреплённые</ListSection>
      <ListRow
        icon="chat"
        title="Идеи для методологии"
        hovered
        pinned
        meta="12:40"
        onPinToggle={noop}
        onActions={noop}
      />
      <ListSection>Сегодня</ListSection>
      <ListRow
        icon="chat"
        title="Применение RAG в образовании"
        selected
        status="running"
        onPinToggle={noop}
        onActions={noop}
      />
      <ListRow
        icon="chat"
        title="План ВКР"
        hovered
        status="waiting"
        onPinToggle={noop}
        onActions={noop}
      />
      <ListRow
        icon="chat"
        title="Перевод аннотации"
        bold
        status="unread"
        statusLabel="Новое"
        onPinToggle={noop}
        onActions={noop}
      />
      <ListRow
        icon="chat"
        title="Проверка оригинальности"
        status="error"
        onPinToggle={noop}
        onActions={noop}
      />
      <ListSection>Документы</ListSection>
      <ListRow icon="document" title="Черновик статьи" meta="вчера" />
      <div className="flex h-[var(--row-h)] items-center rounded-sm pr-[var(--space-2)] pl-[var(--space-8)] text-[12px] leading-[1.35] text-subtle">
        Ещё 2
      </div>
    </div>
  ),
};
