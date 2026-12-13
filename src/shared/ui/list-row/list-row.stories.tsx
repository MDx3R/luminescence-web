import type { Meta, StoryObj } from "@storybook/react-vite";

import { IconButton } from "@/components/ui/icon-button";
import { Icon } from "@/shared/ui/icon";
import { ListRow } from "@/shared/ui/list-row";

const meta = {
  title: "components/ListRow",
  component: ListRow,
} satisfies Meta<typeof ListRow>;

export default meta;

type Story = StoryObj<typeof meta>;

const rowActions = (
  <>
    <IconButton
      size="sm"
      aria-pressed="false"
      label="Закрепить"
      className="size-[var(--seg-h)]"
    >
      <Icon name="pin" size="md" />
    </IconButton>
    <IconButton size="sm" label="Действия" className="size-[var(--seg-h)]">
      <Icon name="ellipsis" size="md" />
    </IconButton>
  </>
);

export const Default: Story = {
  args: {
    leading: <Icon name="document" size="md" />,
    title: "Черновик статьи",
    meta: "вчера",
    className: "w-[var(--sidebar-w)]",
  },
};

export const Hover: Story = {
  args: {
    hover: true,
    leading: <Icon name="chat" size="md" />,
    title: "План ВКР",
    actions: rowActions,
    className: "w-[var(--sidebar-w)]",
  },
};

export const Active: Story = {
  args: {
    active: true,
    leading: <Icon name="chat" size="md" />,
    title: "Применение RAG в образовании",
    actions: rowActions,
    className: "w-[var(--sidebar-w)]",
  },
};

export const Pinned: Story = {
  args: {
    hover: true,
    leading: <Icon name="chat" size="md" />,
    title: "Идеи для методологии",
    meta: "12:40",
    className: "w-[var(--sidebar-w)]",
  },
};

export const MoreToggle: Story = {
  args: {
    more: true,
    children: "Ещё 2",
  },
};
