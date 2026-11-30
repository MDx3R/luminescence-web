import type { Meta, StoryObj } from "@storybook/react-vite";

import { Participants } from "@/components/ui/participants";

const meta = {
  title: "components/Participants",
  component: Participants,
} satisfies Meta<typeof Participants>;

export default meta;

type Story = StoryObj<typeof meta>;

export const WithMembers: Story = {
  args: {
    className: "w-[277px]",
    orchestrator: {
      id: "lead",
      letter: "Н",
      name: "Научный руководитель",
      subtitle: "Ведёт курсовую · Sonnet 5.5",
      color: "var(--accent)",
      tint: "var(--accent-tint)",
    },
    members: [
      {
        id: "method",
        letter: "М",
        name: "Методолог",
        subtitle: "позвал Научный руководитель",
        color: "var(--info)",
        tint: "var(--info-tint)",
      },
      {
        id: "norm",
        letter: "К",
        name: "Нормоконтролёр",
        color: "var(--success)",
        tint: "var(--success-tint)",
      },
    ],
  },
};

export const OrchestratorOnly: Story = {
  args: {
    className: "w-[278px]",
    orchestrator: {
      id: "universal",
      letter: "У",
      name: "Универсальный",
      subtitle: "Отвечает по источникам · Auto",
      color: "var(--accent)",
      tint: "var(--accent-tint)",
    },
  },
};
