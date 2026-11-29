import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

const meta = {
  title: "components/Field",
  component: Field,
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FolderName: Story = {
  args: {
    label: "Название папки",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Название папки"
      defaultValue="ML-курсовая"
      className="w-[320px]"
    />
  ),
};

export const Idle: Story = {
  args: {
    label: "Покой",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Покой"
      placeholder="Введите название"
      className="w-[320px]"
    />
  ),
};

export const Hover: Story = {
  args: {
    label: "Наведение",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Наведение"
      placeholder="Введите название"
      className="w-[320px]"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("textbox", { name: "Наведение" }));
  },
};

export const Focus: Story = {
  args: {
    label: "Фокус",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Фокус"
      defaultValue="Обзор литературы"
      className="w-[320px] caret-transparent"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Фокус" });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    if (input instanceof HTMLInputElement) {
      input.setSelectionRange(0, 0);
    }
  },
};

export const SearchFocus: Story = {
  args: {
    label: "Поиск",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Поиск"
      placeholder="Найти в папке"
      className="w-[320px]"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox", { name: "Поиск" })).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: {
    label: "Отключено",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Отключено"
      defaultValue="Только чтение"
      disabled
      className="w-[320px]"
    />
  ),
};

export const Error: Story = {
  args: {
    label: "Ошибка",
    children: null,
  },
  render: () => (
    <Input
      aria-label="Ошибка"
      defaultValue="Неверный адрес"
      aria-invalid
      className="w-[320px]"
    />
  ),
};

export const TextareaStory: Story = {
  args: {
    label: "Инструкции",
    children: null,
  },
  render: () => (
    <Textarea
      aria-label="Инструкции"
      placeholder="Опишите роль агента"
      className="w-[320px]"
    />
  ),
};

export const Select: Story = {
  args: {
    label: "Роль",
    children: null,
  },
  render: () => (
    <NativeSelect
      aria-label="Роль"
      defaultValue="Аналитик литературы"
      className="w-[320px]"
    >
      <option value="Аналитик литературы">Аналитик литературы</option>
      <option value="Редактор">Редактор</option>
      <option value="Переводчик">Переводчик</option>
    </NativeSelect>
  ),
};
