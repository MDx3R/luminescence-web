import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "@/components/ui/button";
import {
  PickerEmpty,
  PickerPanel,
  PickerSwitcherTrigger,
} from "@/components/ui/picker";

const meta = {
  title: "components/Picker",
  component: PickerPanel,
} satisfies Meta<typeof PickerPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FolderSwitcher: Story = {
  args: {
    label: "Выбор папки",
    query: "",
    placeholder: "Найти папку…",
    searchLabel: "Поиск папки",
    children: null,
  },
  render: () => (
    <PickerSwitcherTrigger
      letter="M"
      title="ML-курсовая"
      color="var(--accent-ink)"
      tint="var(--accent-tint)"
      expanded
      label="Папка ML-курсовая, сменить"
    />
  ),
};

export const EmptySearch: Story = {
  args: {
    label: "Пустой выбор папки",
    query: "квантовая химия",
    placeholder: "Найти папку…",
    searchLabel: "Поиск папки",
    footerAlign: "end",
    children: <PickerEmpty />,
    footer: (
      <>
        <Button variant="ghost" type="button">
          Сбросить
        </Button>
        <Button variant="primary" type="button">
          Готово
        </Button>
      </>
    ),
  },
};
