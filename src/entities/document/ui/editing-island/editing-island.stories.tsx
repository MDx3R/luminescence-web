import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";
import { IslandDivider } from "@/shared/ui/island";

import { EditingIsland, EditingIslandButton } from "./editing-island";

const meta = {
  title: "components/EditingIsland",
  component: EditingIsland,
} satisfies Meta<typeof EditingIsland>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Toolbar: Story = {
  args: {
    ariaLabel: "Форматирование выделенного текста",
    children: (
      <>
        <EditingIslandButton aria-label="Быстрые действия ИИ">
          <Icon name="quick-actions" size="lg" />
        </EditingIslandButton>
        <EditingIslandButton icon="comment" aria-label="Комментарий" />
        <IslandDivider />
        <EditingIslandButton icon="plus" aria-label="Вставить" />
        <EditingIslandButton aria-label="Стиль">
          Тт
          <Icon name="chevron-down" size="sm" />
        </EditingIslandButton>
        <IslandDivider />
        <EditingIslandButton format="bold" aria-label="Жирный">
          B
        </EditingIslandButton>
        <EditingIslandButton format="italic" aria-label="Курсив">
          I
        </EditingIslandButton>
        <EditingIslandButton format="underline" aria-label="Подчёркнутый">
          U
        </EditingIslandButton>
        <EditingIslandButton format="strike" aria-label="Зачёркнутый">
          S
        </EditingIslandButton>
        <EditingIslandButton format="code" aria-label="Код">
          {"{}"}
        </EditingIslandButton>
        <IslandDivider />
        <EditingIslandButton aria-label="Список">
          <Icon name="list" size="md" />
          <Icon name="chevron-down" size="sm" />
        </EditingIslandButton>
        <IslandDivider />
        <EditingIslandButton icon="link" aria-label="Ссылка" />
        <EditingIslandButton format="cite" aria-label="Ссылка на источник">
          [1]
        </EditingIslandButton>
      </>
    ),
  },
};
