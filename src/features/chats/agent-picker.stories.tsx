import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  AgentPicker,
  type AgentPickerGroup,
} from "@/features/chats/components/agent-picker";

const meta = {
  title: "components/AgentPicker",
  component: AgentPicker,
} satisfies Meta<typeof AgentPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

const groups: AgentPickerGroup[] = [
  {
    label: "Недавние",
    items: [
      {
        id: "analyst",
        letter: "А",
        name: "Аналитик литературы",
        meta: "Обзор и библиография · Auto",
        color: "var(--accent-ink)",
        tint: "var(--accent-tint)",
        selected: true,
      },
      {
        id: "universal",
        letter: "У",
        name: "Универсальный",
        meta: "Отвечает по источникам и вебу · Auto",
        color: "var(--ink)",
        tint: "var(--hover)",
      },
    ],
  },
  {
    label: "Исследование",
    items: [
      {
        id: "method",
        letter: "М",
        name: "Методолог",
        meta: "Проектирует исследование с автором · Opus 5.5",
        color: "var(--accent)",
        tint: "var(--accent-tint)",
      },
    ],
  },
];

const noop = () => {};

export const FolderOrchestrator: Story = {
  args: {
    label: "Оркестратор папки",
    query: "",
    groups,
    onOpenLibrary: noop,
  },
};

export const ChatOrchestrator: Story = {
  args: {
    label: "Оркестратор чата",
    query: "",
    groups,
    onOpenLibrary: noop,
    onOpenChatSettings: noop,
  },
};
