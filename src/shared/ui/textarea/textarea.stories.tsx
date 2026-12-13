import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Textarea } from "@/shared/ui/textarea";

const meta = {
  title: "components/Textarea",
  component: Textarea,
  decorators: [
    (Story) => (
      <div className="w-[calc(var(--sidebar-w)+var(--space-10))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Textarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Idle: Story = {
  args: { placeholder: "Опишите роль и задачи агента" },
};

export const Hover: Story = {
  args: {
    placeholder: "Опишите роль и задачи агента",
    // H-1: динамическая смена border-color по :hover в Chromium Skia сдвигает AA левого скругления на 1/255 относительно статичного .is-hover из DS shots.mjs; реальный :hover проверяется через CDP в visual.test.tsx.
    className: "border-line-check",
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("textbox"));
  },
};

export const Focus: Story = {
  args: { defaultValue: "Проверять ссылки на источники и даты публикаций." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: "Системная инструкция заблокирована для редактирования.",
  },
};

export const Error: Story = {
  args: {
    error: true,
    defaultValue: "Укажите хотя бы один критерий проверки.",
  },
};

export const AutoGrow: Story = {
  args: {
    defaultValue:
      "1. Выдели ключевые тезисы по каждой статье и отдели факты от оценок.\n" +
      "2. Сверь числовые показатели и даты публикаций с первоисточниками.\n" +
      "3. Собери краткую сводку расхождений и отметь спорные формулировки для редактора.\n" +
      "4. Сохрани ссылки в формате цитирования проекта.",
  },
};

export const OverflowScroll: Story = {
  args: {
    defaultValue:
      "1. Проанализируй загруженные источники и сформируй структуру отчёта по разделам исследования.\n" +
      "2. Проверь каждое утверждение на наличие подтверждающей цитаты из базы знаний папки.\n" +
      "3. При обнаружении противоречий между отчётами за разные годы выпиши обе версии с указанием даты.\n" +
      "4. Отметь пробелы в данных, где не хватает первичных измерений или методологии выборки.\n" +
      "5. Сравни метрики удержания, стоимости привлечения и окупаемости в единой таблице.\n" +
      "6. Подготовь короткие выводы для руководства без технического жаргона.\n" +
      "7. Проверь единообразие терминов, сокращений и единиц измерения по всему тексту документа.\n" +
      "8. Не добавляй внешние ссылки и не домысливай отсутствующие значения показателей.\n" +
      "9. При сомнениях в трактовке формулировки вынеси вопрос в список уточнений перед финальной правкой.",
  },
};
