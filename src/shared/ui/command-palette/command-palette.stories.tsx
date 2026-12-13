import type { Meta, StoryObj } from "@storybook/react-vite";

import { CommandPalette } from "./command-palette";

const meta: Meta<typeof CommandPalette> = {
  title: "components/CommandPalette",
  component: CommandPalette,
};

export default meta;
type Story = StoryObj<typeof CommandPalette>;

const noop = () => undefined;

export const Palette: Story = {
  args: {
    "aria-label": "Палитра команд",
    query: "обзор",
    placeholder: "Искать в папке…",
    onQueryChange: noop,
    onClear: noop,
    scope: {
      badge: "С",
      label: "Статья в журнал",
      removeTip: "Снять область поиска",
      onRemove: noop,
    },
    groups: [
      {
        title: "Недавнее в папке",
        items: [
          {
            id: "c1",
            icon: "chat",
            title: (
              <>
                <mark>Обзор</mark> аналогов
              </>
            ),
            meta: "Статья в журнал",
            active: true,
          },
          {
            id: "d1",
            icon: "document",
            title: (
              <>
                Литературный <mark>обзор</mark>, глава 1
              </>
            ),
            meta: "Документы",
          },
        ],
      },
      {
        title: "Команды",
        items: [
          {
            id: "cmd1",
            icon: "chevron-right",
            title: "Новый чат в папке",
            kbd: "Ctrl + N",
          },
          {
            id: "cmd2",
            icon: "chevron-right",
            title: "Сменить папку",
            kbd: "Ctrl + O",
          },
        ],
      },
    ],
  },
};
