import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { Participants } from "./participants";

const meta = {
  title: "components/Participants",
  component: Participants,
} satisfies Meta<typeof Participants>;

export default meta;

type Story = StoryObj<typeof meta>;

const ORCHESTRATOR = {
  tile: (
    <Tile size="md" tone="accent">
      Н
    </Tile>
  ),
  name: "Научный руководитель",
  meta: "Ведёт курсовую · Sonnet 5.5",
  onChange: () => {},
};

export const WithMembers: Story = {
  args: {
    ariaLabel: "В этом чате",
    orchestrator: ORCHESTRATOR,
    members: [
      {
        id: "method",
        tile: (
          <Tile size="md" tone="info">
            М
          </Tile>
        ),
        name: "Методолог",
        via: "позвал Научный руководитель",
        removeTip: "Убрать Методолога из чата",
        onRemove: () => {},
      },
      {
        id: "norm",
        tile: (
          <Tile size="md" tone="success">
            К
          </Tile>
        ),
        name: "Нормоконтролёр",
        removeTip: "Убрать Нормоконтролёра из чата",
        onRemove: () => {},
      },
    ],
    onInvite: () => {},
  },
};

export const OrchestratorOnly: Story = {
  args: {
    ariaLabel: "В этом чате",
    orchestrator: ORCHESTRATOR,
    members: [],
    onInvite: () => {},
  },
};
