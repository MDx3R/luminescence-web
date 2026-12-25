import type { Meta, StoryObj } from "@storybook/react-vite";

import { MenuSurface } from "./menu";

const meta: Meta<typeof MenuSurface> = {
  title: "components/Menu",
  component: MenuSurface,
};

export default meta;
type Story = StoryObj<typeof MenuSurface>;

export const Commands: Story = {
  args: {
    "aria-label": "Действия",
    items: [
      { id: "rename", icon: "pencil", label: "Переименовать" },
      { id: "pin", icon: "pin", label: "Закрепить" },
      { id: "move", icon: "folder", label: "Переместить в папку…" },
      { id: "copy", icon: "link", label: "Скопировать ссылку" },
      { type: "divider", id: "d1" },
      {
        id: "sidebar",
        icon: "panel-left",
        label: "Свернуть боковую панель",
        kbd: "Ctrl + \\",
      },
      { type: "divider", id: "d2" },
      { id: "delete", icon: "close", label: "Удалить", danger: true },
    ],
  },
};

export const Account: Story = {
  args: {
    "aria-label": "Аккаунт",
    account: {
      initials: "Д",
      name: "Дмитрий",
      email: "dmitry@example.com",
      plan: "Plus",
    },
    items: [
      { id: "profile", icon: "circle-user", label: "Профиль" },
      { id: "plan", icon: "sparkles", label: "Тариф" },
      { type: "divider", id: "d1" },
      { id: "logout", icon: "log-out", label: "Выйти" },
    ],
  },
};

export const Toc: Story = {
  args: {
    "aria-label": "Оглавление",
    items: [
      { id: "ch1", label: "Глава 1. Обзор литературы" },
      { id: "s1", label: "1.1 Постановка задачи", tocLevel: 2 },
      {
        id: "s2",
        label: "1.2 Применение в высшем образовании",
        tocLevel: 2,
        current: true,
      },
      {
        id: "s2-1",
        label: "Ограничения точности и цитирования",
        tocLevel: 3,
      },
      { id: "s3", label: "1.3 Сравнение подходов", tocLevel: 2 },
    ],
  },
};

export const Attach: Story = {
  args: {
    variant: "wide",
    "aria-label": "Прикрепить к сообщению",
    items: [
      {
        id: "upload",
        icon: "paperclip",
        label: "Прикрепить файлы",
        desc: "Загрузить с компьютера",
        kbd: "Ctrl+U",
      },
      {
        id: "sources",
        icon: "sources",
        label: "Выбрать источники",
        desc: "Базы знаний и файлы библиотеки",
        kbd: "#",
      },
      {
        id: "all-lib",
        icon: "database",
        label: "Вся библиотека",
        desc: "Искать по всем источникам в этом чате",
      },
    ],
  },
};
