import type { Meta, StoryObj } from "@storybook/react-vite";

import { AgentCard } from "@/features/library/components/agent-card";

const meta = {
  title: "components/AgentCard",
  component: AgentCard,
} satisfies Meta<typeof AgentCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Card: Story = {
  args: {
    name: "Научный руководитель",
    author: "Luminescence",
    official: true,
    role: "Смотрит на работу целиком: структура, логика глав, соответствие темы и выводов. Даёт замечания, как на консультации, — по пунктам и с приоритетом.",
    glyph: "cap",
    tileBg: "var(--accent-tint)",
    tileColor: "var(--accent)",
    model: "Auto",
    toolsCount: 3,
    toolsTitle:
      "Поиск по источникам, Чтение документов папки, Вопрос пользователю",
    copiesLabel: "4820",
  },
  render: (args) => (
    <div className="flex w-[320px] flex-col gap-4">
      <AgentCard {...args} />
      <AgentCard
        name="Статистик"
        author="Дмитрий К."
        badge={{ label: "ваш", icon: "globe" }}
        role="Считает и проверяет гипотезы"
        glyph="chart"
        tileBg="var(--teal-tint)"
        tileColor="var(--teal)"
        model="Claude Sonnet 5.5"
        toolsCount={4}
        toolsTitle="Поиск по источникам, Интернет, Правка документов, Создание документов"
        copiesLabel="0"
        hovered
      />
    </div>
  ),
};
