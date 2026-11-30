import type { Meta, StoryObj } from "@storybook/react-vite";

import { FolderPicker } from "@/features/folders/components/folder-picker";

const meta = {
  title: "components/FolderPicker",
  component: FolderPicker,
} satisfies Meta<typeof FolderPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Picker: Story = {
  args: {
    query: "",
    pinned: [
      {
        id: "ml",
        name: "ML-курсовая",
        letter: "M",
        color: "var(--accent-ink)",
        tint: "var(--accent-tint)",
        pinned: true,
        selected: true,
        status: "running",
      },
      {
        id: "vkr",
        name: "ВКР",
        letter: "В",
        color: "var(--wait-ink)",
        tint: "var(--wait-tint)",
        pinned: true,
        hovered: true,
      },
    ],
    recent: [
      {
        id: "article",
        name: "Статья в журнал",
        letter: "С",
        color: "var(--success)",
        tint: "var(--success-tint)",
        hovered: true,
        menuOpen: true,
        status: "unread",
      },
    ],
  },
};
