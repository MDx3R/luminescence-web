import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Field } from "@/shared/ui/field";
import { NativeSelect } from "@/shared/ui/native-select";
import { TextInput } from "@/shared/ui/text-input";
import { Textarea } from "@/shared/ui/textarea";

const meta = {
  title: "components/Field",
  component: Field,
  decorators: [
    (Story) => (
      <div className="w-[calc(var(--sidebar-w)+var(--space-10))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {
  args: {
    label: "Название папки",
    htmlFor: "field-idle",
    children: <TextInput id="field-idle" placeholder="Введите название" />,
  },
};

export const Hover: Story = {
  args: {
    label: "Название папки",
    htmlFor: "field-hover",
    children: (
      <TextInput
        id="field-hover"
        placeholder="Введите название"
        // H-1: динамическая смена border-color по :hover в Chromium Skia сдвигает AA левого скругления на 1/255 относительно статичного .is-hover из DS shots.mjs; реальный :hover проверяется через CDP в visual.test.tsx.
        className="border-line-check"
      />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const Focus: Story = {
  args: {
    label: "Тема исследования",
    htmlFor: "field-focus",
    children: <TextInput id="field-focus" defaultValue="Обзор литературы" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const SearchFocus: Story = {
  args: {
    label: "Поиск",
    htmlFor: "field-search-focus",
    children: <TextInput id="field-search-focus" placeholder="Найти в папке" />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: {
    label: "Доступ",
    htmlFor: "field-disabled",
    children: (
      <TextInput id="field-disabled" defaultValue="Только чтение" disabled />
    ),
  },
};

export const Error: Story = {
  args: {
    label: "Ссылка на источник",
    htmlFor: "field-error",
    children: (
      <TextInput id="field-error" defaultValue="Неверный адрес" error />
    ),
  },
};

export const TextareaField: Story = {
  args: {
    label: "Инструкции",
    htmlFor: "field-textarea",
    children: (
      <Textarea id="field-textarea" placeholder="Опишите роль агента" />
    ),
  },
};

export const SelectField: Story = {
  args: {
    label: "Роль",
    htmlFor: "field-select",
    children: (
      <NativeSelect id="field-select" defaultValue="Аналитик литературы">
        <option value="Аналитик литературы">Аналитик литературы</option>
        <option value="Редактор">Редактор</option>
        <option value="Переводчик">Переводчик</option>
      </NativeSelect>
    ),
  },
};
