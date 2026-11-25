import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";

import { Icon } from "@/components/icon";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

const meta = {
  title: "components/ui/Menu",
  component: Menu,
} satisfies Meta<typeof Menu>;

export default meta;

type Story = StoryObj<typeof meta>;

function Пункт({
  icon,
  label,
  shortcut,
  danger,
}: {
  icon: "pencil" | "pin" | "folder" | "link" | "panel-left" | "close";
  label: string;
  shortcut?: string;
  danger?: boolean;
}) {
  return (
    <MenuItem className={danger ? "text-danger" : undefined}>
      <Icon
        name={icon}
        size="md"
        className={danger ? "text-danger" : "text-muted"}
      />
      <span className="min-w-0 flex-1">{label}</span>
      {shortcut ? (
        <span className="inline-flex h-[var(--status)] items-center rounded-full bg-hover px-[var(--space-2)] text-ui-meta text-muted">
          {shortcut}
        </span>
      ) : null}
    </MenuItem>
  );
}

function Окно() {
  return (
    <Menu open>
      <MenuTrigger
        aria-label="Меню"
        className="block size-0 overflow-hidden p-0"
      />
      <MenuContent>
        <Пункт icon="pencil" label="Переименовать" />
        <Пункт icon="pin" label="Закрепить" />
        <Пункт icon="folder" label="Переместить в папку…" />
        <Пункт icon="link" label="Скопировать ссылку" />
        <MenuSeparator />
        <Пункт
          icon="panel-left"
          label="Свернуть боковую панель"
          shortcut="Ctrl + \"
        />
        <MenuSeparator />
        <Пункт icon="close" label="Удалить" danger />
      </MenuContent>
    </Menu>
  );
}

export const Closed: Story = {
  render: () => (
    <Menu>
      <MenuTrigger className="h-[var(--row-h)] rounded-sm px-[var(--space-3)] text-ui-row">
        Действия
      </MenuTrigger>
      <MenuContent>
        <Пункт icon="pencil" label="Переименовать" />
      </MenuContent>
    </Menu>
  ),
};

export const Open: Story = {
  render: () => <Окно />,
  play: async () => {
    const body = within(document.body);
    await userEvent.hover(body.getByRole("menuitem", { name: "Закрепить" }));
  },
};
