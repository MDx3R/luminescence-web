import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { userEvent, within } from "storybook/test";

import { Icon } from "@/components/icon";
import { Kbd } from "@/components/ui/kbd";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu";

const meta = {
  title: "components/Menu",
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
      {shortcut ? <Kbd>{shortcut}</Kbd> : null}
    </MenuItem>
  );
}

function MenuPreview() {
  const [portalRoot, setPortalRoot] = useState<HTMLDivElement | null>(null);

  return (
    <div ref={setPortalRoot} className="relative h-[246px] w-[302px]">
      <Menu open>
        <MenuTrigger
          aria-label="Меню"
          className="block size-0 overflow-hidden p-0"
        />
        <MenuContent
          sideOffset={0}
          container={portalRoot}
          className="w-[302px]"
        >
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
    </div>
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
  render: () => <MenuPreview />,
  play: async () => {
    const body = within(document.body);
    await userEvent.hover(body.getByRole("menuitem", { name: "Закрепить" }));
  },
};
