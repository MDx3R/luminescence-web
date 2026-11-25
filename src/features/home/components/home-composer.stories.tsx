import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { HomeComposer } from "@/features/home/components/home-composer";

const meta = {
  title: "features/home/HomeComposer",
  component: HomeComposer,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof HomeComposer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Покой: пустое поле, отправка неактивна — состояние Composer «покой». */
export const Rest: Story = {};

/** Черновик с текстом без готовности к отправке (только пробелы не считаются). */
export const WithDraft: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Сообщение агенту" });
    await userEvent.type(field, "Проверка композера");
    await expect(field).toHaveValue("Проверка композера");
  },
};

/** Текст, при котором кнопка отправки активна. */
export const SendReady: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox", { name: "Сообщение агенту" });
    await userEvent.type(field, "Новый чат");
    const send = canvas.getByRole("button", { name: "Отправить" });
    await expect(send).toBeEnabled();
  },
};