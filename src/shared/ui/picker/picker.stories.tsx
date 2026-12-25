import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";
import { ListRow } from "@/shared/ui/list-row";
import { Tile } from "@/shared/ui/tile";

import { Picker, PickerGroup, PickerRow } from "./picker";

const meta: Meta<typeof Picker> = {
  title: "components/Picker",
  component: Picker,
};

export default meta;
type Story = StoryObj<typeof Picker>;

const noop = () => undefined;

export const Default: Story = {
  args: {
    role: "menu",
    "aria-label": "Универсальный выбор",
    search: { placeholder: "Найти…", onChange: noop },
    header: (
      <PickerRow
        selection="single"
        selected={false}
        leading={<Tile size="md" tone="accent" icon="quick-actions" />}
        title="Auto"
        subtitle="Подбирает вариант автоматически"
        onSelect={noop}
      />
    ),
    footer: (
      <ListRow
        leading={
          <Icon name="plus" size="md" className="shrink-0" aria-hidden />
        }
        title="Создать элемент"
        onClick={noop}
      />
    ),
    footerStack: true,
    children: (
      <PickerGroup title="Недавние">
        <PickerRow
          selection="single"
          selected
          leading={
            <Tile size="md" tone="accent">
              Н
            </Tile>
          }
          title="Научный руководитель"
          subtitle="Ведёт курсовую целиком"
          onSelect={noop}
        />
        <PickerRow
          selection="single"
          selected={false}
          leading={
            <Tile size="md" tone="teal">
              С
            </Tile>
          }
          title="Статистик"
          subtitle="Проверяет гипотезы и метрики"
          onSelect={noop}
        />
      </PickerGroup>
    ),
  },
};

export const Empty: Story = {
  args: {
    "aria-label": "Пустой пикер",
    search: { value: "квант", placeholder: "Найти…", onChange: noop },
    empty: true,
    emptyText: "Ничего не нашлось",
    kbdHints: [
      { key: "Enter", label: " выбрать" },
      { key: "Esc", label: " закрыть" },
    ],
  },
};
