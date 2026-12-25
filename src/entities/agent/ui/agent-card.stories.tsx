import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";
import { Tile } from "@/shared/ui/tile";

import { AgentCard } from "./agent-card";

const noop = () => {};

const meta = {
  title: "components/AgentCard",
  component: AgentCard,
  decorators: [
    (Story) => (
      <div className="w-[calc(var(--sidebar-w)+var(--space-10))] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Card: Story = {
  args: {
    ariaLabel: "Статистик",
    avatar: <Tile size="lg" tone="info" icon="chart-column" />,
    name: "Статистик",
    author: "Дмитрий К.",
    badge: {
      icon: <Icon name="globe" size="12" aria-hidden />,
      label: "ваш",
    },
    role: "Считает и проверяет статистические гипотезы по таблицам и итогам экспериментов.",
    model: (
      <>
        <Icon name="quick-actions" size="md" aria-hidden />
        Auto
      </>
    ),
    isAuto: true,
    toolsCount: 4,
    toolsTip:
      "Поиск по источникам, Интернет, Правка документов, Создание документов",
    copiesCount: 12,
    actionLabel: "Открыть",
    onAction: noop,
  },
};
