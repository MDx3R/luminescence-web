import type { Meta, StoryObj } from "@storybook/react-vite";

import { FolderPicker } from "./folder-picker";

const noop = () => {};

const meta = {
  title: "components/FolderPicker",
  component: FolderPicker,
} satisfies Meta<typeof FolderPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Picker: Story = {
  args: {
    ariaLabel: "Выбор папки",
    searchPlaceholder: "Найти папку…",
    groups: [
      {
        items: [{ id: "loose", loose: true, name: "Без папки" }],
      },
      {
        title: "Закреплённые",
        items: [
          {
            id: "ml",
            initials: "M",
            tone: "accent",
            name: "ML-курсовая",
            active: true,
            status: "running",
            canPin: true,
            pinned: true,
            onMenu: noop,
          },
          {
            id: "vkr",
            initials: "В",
            tone: "wait",
            name: "ВКР",
            canPin: true,
            pinned: true,
            onMenu: noop,
          },
        ],
      },
      {
        title: "Недавние",
        items: [
          {
            id: "art",
            initials: "С",
            tone: "success",
            name: "Статья в журнал",
            status: "unread",
          },
        ],
      },
    ],
    footerAction: {
      label: "Новая папка",
      hint: (
        <>
          <b>↑↓</b> <b>↵</b>
        </>
      ),
    },
  },
};

export const EmptySearch: Story = {
  args: {
    ariaLabel: "Пустой поиск папок",
    query: "квант",
    onQueryChange: noop,
    groups: [],
    emptyText: "Ничего не нашлось по запросу «квант».",
    footerAction: {
      label: "Создать папку «квант»",
    },
  },
};
