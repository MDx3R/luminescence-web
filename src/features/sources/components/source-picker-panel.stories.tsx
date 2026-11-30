import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  SourcePickerPanel,
  type SourcePickerAreaItem,
} from "@/features/sources/components/source-picker-panel";

const meta = {
  title: "components/SourcePicker",
  component: SourcePickerPanel,
} satisfies Meta<typeof SourcePickerPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

const baseAreas: SourcePickerAreaItem[] = [
  { id: "theory", letter: "Т", name: "Теория", count: 4 },
  { id: "methods", letter: "М", name: "Методы", count: 1 },
  { id: "data", letter: "Д", name: "Данные", count: 2 },
  { id: "req", letter: "Т", name: "Требования", count: 3 },
  { id: "stats", letter: "С", name: "Статистика", count: 1 },
  { id: "ethics", letter: "Э", name: "Этика ИИ", count: 1 },
  { id: "pedagogy", letter: "П", name: "Педагогика", count: 1 },
  { id: "preprints", letter: "П", name: "Препринты", count: 1 },
];

export const ChatSources: Story = {
  args: {
    label: "Источники чата",
    query: "",
    lockedItems: [
      {
        id: "folder-docs",
        icon: "folder",
        title: "Документы папки",
        subtitle: "6 документов",
      },
      {
        id: "agent-knowledge",
        icon: "graduation-cap",
        title: "Знания · Научный руководитель",
        subtitle: "Требования, Методы · 4 док.",
        color: "var(--accent)",
        tint: "var(--check-via)",
      },
    ],
    allSelected: true,
    allCountLabel: "14 источников",
    areas: baseAreas,
    summaryText: "Ищет по всем источникам и документам папки",
  },
};

export const FolderSources: Story = {
  args: {
    label: "Источники папки",
    query: "",
    lockedItems: [
      {
        id: "folder-docs",
        icon: "folder",
        title: "Документы папки",
        subtitle: "6 документов",
      },
    ],
    allSelected: false,
    allCountLabel: "14 источников",
    areas: baseAreas.map((area) =>
      area.id === "theory" ? { ...area, selected: true } : area
    ),
    tags: [{ id: "tag-1", name: "#вуз/методички", count: 3 }],
    summaryText: "Выбрано 3 источника",
    showReset: true,
  },
};
