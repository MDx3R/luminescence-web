import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";

import { ContextMenu } from "./context-menu";

const meta = {
  title: "components/ContextMenu",
  component: ContextMenu,
} satisfies Meta<typeof ContextMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

const entries = [
  {
    kind: "action" as const,
    label: "Переименовать",
    icon: "rename" as const,
    onSelect: () => undefined,
  },
  {
    kind: "action" as const,
    label: "Закрепить",
    icon: "pin" as const,
    onSelect: () => undefined,
  },
  { kind: "separator" as const, id: "after-pin" },
  {
    kind: "action" as const,
    label: "Удалить",
    icon: "trash" as const,
    danger: true,
    onSelect: () => undefined,
  },
];

export const Closed: Story = {
  args: {
    title: "Чат · Выбор темы",
    plain: true,
    entries,
    children: (
      <button type="button" className="text-ui-row">
        Выбор темы
      </button>
    ),
  },
};

export const Open: Story = {
  args: {
    title: "Чат · Выбор темы",
    plain: true,
    entries,
    children: (
      <button type="button" className="text-ui-row">
        Выбор темы
      </button>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.pointer({
      keys: "[MouseRight]",
      target: canvas.getByRole("button", { name: "Выбор темы" }),
    });
    await within(document.body).findByRole("menu");
  },
};
