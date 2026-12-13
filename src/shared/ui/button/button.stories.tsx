import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Button } from "@/shared/ui/button";

const meta = {
  title: "components/Button",
  component: Button,
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

const hoverPlay =
  (name: string): Story["play"] =>
  async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("button", { name }));
  };

const focusPlay =
  (name: string): Story["play"] =>
  async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name })).toHaveFocus();
  };

export const Fill: Story = {
  args: { variant: "primary", children: "Сохранить" },
};
export const FillHover: Story = {
  args: { variant: "primary", children: "Сохранить" },
  play: hoverPlay("Сохранить"),
};
export const FillPressed: Story = {
  args: {
    variant: "primary",
    children: "Сохранить",
    className: "bg-ink-body opacity-90",
  },
};
export const FillFocus: Story = {
  args: { variant: "primary", children: "Сохранить" },
  play: focusPlay("Сохранить"),
};
export const FillDisabled: Story = {
  args: { variant: "primary", children: "Сохранить", disabled: true },
};

export const Line: Story = {
  args: { variant: "outline", children: "Не сейчас" },
};
export const LineHover: Story = {
  args: { variant: "outline", children: "Не сейчас" },
  play: hoverPlay("Не сейчас"),
};
export const LinePressed: Story = {
  args: { variant: "outline", children: "Не сейчас", className: "bg-selected" },
};
export const LineFocus: Story = {
  args: { variant: "outline", children: "Не сейчас" },
  play: focusPlay("Не сейчас"),
};
export const LineDisabled: Story = {
  args: { variant: "outline", children: "Не сейчас", disabled: true },
};

export const Quiet: Story = {
  args: { variant: "ghost", children: "Отмена" },
};
export const QuietHover: Story = {
  args: { variant: "ghost", children: "Отмена" },
  play: hoverPlay("Отмена"),
};
export const QuietPressed: Story = {
  args: { variant: "ghost", children: "Отмена", className: "bg-selected" },
};
export const QuietFocus: Story = {
  args: { variant: "ghost", children: "Отмена" },
  play: focusPlay("Отмена"),
};
export const QuietDisabled: Story = {
  args: { variant: "ghost", children: "Отмена", disabled: true },
};

export const Danger: Story = {
  args: { variant: "danger", children: "Удалить" },
};
export const DangerHover: Story = {
  args: { variant: "danger", children: "Удалить" },
  play: hoverPlay("Удалить"),
};
export const DangerPressed: Story = {
  args: {
    variant: "danger",
    children: "Удалить",
    className: "bg-danger-tint opacity-85",
  },
};
export const DangerFocus: Story = {
  args: { variant: "danger", children: "Удалить" },
  play: focusPlay("Удалить"),
};
export const DangerDisabled: Story = {
  args: { variant: "danger", children: "Удалить", disabled: true },
};

export const DangerFill: Story = {
  args: { variant: "danger-fill", children: "Удалить" },
};

export const PillFill: Story = {
  args: { variant: "primary", pill: true, children: "Принять все" },
};
export const PillLine: Story = {
  args: { variant: "outline", pill: true, children: "Отклонить" },
};
export const PillQuiet: Story = {
  args: { variant: "ghost", pill: true, children: "Отменить" },
};
