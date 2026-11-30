import type { Meta, StoryObj } from "@storybook/react-vite";

import { CommandPalette } from "@/components/ui/command-palette";

const meta = {
  title: "components/CommandPalette",
  component: CommandPalette,
} satisfies Meta<typeof CommandPalette>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Palette: Story = {
  args: {
    scope: {
      badge: "С",
      label: "Статья в журнал",
    },
    query: "обзор",
    showCaret: true,
    groups: [
      {
        label: "Недавнее в папке",
        items: [
          {
            id: "analog",
            icon: "chat",
            active: true,
            label: (
              <>
                <mark className="rounded-[3px] bg-highlight text-inherit">
                  Обзор
                </mark>{" "}
                аналогов
              </>
            ),
            where: "Статья в журнал",
          },
          {
            id: "lit",
            icon: "document",
            label: (
              <>
                Литературный{" "}
                <mark className="rounded-[3px] bg-highlight text-inherit">
                  обзор
                </mark>
                , глава 1
              </>
            ),
            where: "Документы",
          },
        ],
      },
      {
        label: "Команды",
        items: [
          {
            id: "new-chat",
            icon: "chevron-right",
            label: "Новый чат в папке",
            shortcut: "Ctrl + N",
          },
          {
            id: "switch-folder",
            icon: "chevron-right",
            label: "Сменить папку",
            shortcut: "Ctrl + O",
          },
        ],
      },
    ],
  },
};
