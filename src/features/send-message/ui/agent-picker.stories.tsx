import type { Meta, StoryObj } from "@storybook/react-vite";

import { AgentPicker, type AgentPickerGroup } from "./agent-picker";

const noop = () => {};

const PICKER_GROUPS: readonly AgentPickerGroup[] = [
  {
    title: "Недавние",
    items: [
      {
        id: "analyst",
        initial: "А",
        tone: "accent",
        name: "Аналитик литературы",
        sub: "Обзор и библиография · Auto",
        selected: true,
      },
      {
        id: "universal",
        initial: "У",
        tone: "folder",
        name: "Универсальный",
        sub: "Отвечает по источникам и вебу · Auto",
      },
    ],
  },
  {
    title: "Исследование",
    items: [
      {
        id: "method",
        initial: "М",
        tone: "accent",
        name: "Методолог",
        sub: "Проектирует исследование с автором · Opus 5.5",
      },
    ],
  },
];

const meta = {
  title: "components/AgentPicker",
  component: AgentPicker,
} satisfies Meta<typeof AgentPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FolderOrchestrator: Story = {
  args: {
    wide: true,
    ariaLabel: "Оркестратор папки",
    searchPlaceholder: "Найти агента",
    onQueryChange: noop,
    groups: PICKER_GROUPS,
    footerActions: [
      { icon: "layout-grid", label: "Библиотека агентов", onClick: noop },
    ],
  },
};

export const ChatOrchestrator: Story = {
  args: {
    wide: true,
    ariaLabel: "Оркестратор чата",
    searchPlaceholder: "Найти агента",
    onQueryChange: noop,
    groups: PICKER_GROUPS,
    footerActions: [
      { icon: "layout-grid", label: "Библиотека агентов", onClick: noop },
      { icon: "sliders-horizontal", label: "Настройки чата", onClick: noop },
    ],
  },
};

export const OrchestratorSelect: Story = {
  args: {
    variant: "select",
    ariaLabel: "Сменить оркестратора",
    groups: [
      {
        items: [
          {
            id: "a",
            initial: "А",
            tone: "accent",
            name: "Аналитик",
            selected: true,
          },
          { id: "r", initial: "Р", tone: "info", name: "Редактор" },
          {
            id: "n",
            initial: "Н",
            tone: "accent",
            name: "Научный руководитель",
          },
        ],
      },
    ],
  },
};

export const MentionList: Story = {
  args: {
    variant: "mention",
    ariaLabel: "Позвать агента",
    groups: [
      {
        title: "Позвать в чат",
        items: [
          {
            id: "analyst",
            initial: "А",
            tone: "accent",
            name: "Аналитик литературы",
            meta: "Обзор и библиография",
            selected: true,
          },
          {
            id: "method",
            initial: "М",
            tone: "accent",
            name: "Методолог",
            meta: "Проектирует исследование",
          },
        ],
      },
    ],
    kbdHints: [
      { key: "Enter", label: "вставить" },
      { key: "Esc", label: "закрыть" },
    ],
  },
};
