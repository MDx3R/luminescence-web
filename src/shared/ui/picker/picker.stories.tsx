import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/shared/ui/icon";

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
        leading={
          <span className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm bg-accent-tint text-accent-ink">
            <Icon name="quick-actions" size="md" aria-hidden />
          </span>
        }
        title="Auto"
        subtitle="Подбирает вариант автоматически"
        onSelect={noop}
      />
    ),
    footer: (
      <PickerRow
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
            <span className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm bg-accent-tint text-[length:var(--text-tile-sm)] leading-[var(--leading-none)] font-semibold text-accent-ink">
              Н
            </span>
          }
          title="Научный руководитель"
          subtitle="Ведёт курсовую целиком"
          onSelect={noop}
        />
        <PickerRow
          selection="single"
          selected={false}
          leading={
            <span className="inline-flex size-[var(--tile-24)] shrink-0 items-center justify-center rounded-sm bg-teal-tint text-[length:var(--text-tile-sm)] leading-[var(--leading-none)] font-semibold text-teal">
              С
            </span>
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
