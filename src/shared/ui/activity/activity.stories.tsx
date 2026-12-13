import type { Meta, StoryObj } from "@storybook/react-vite";

import { Activity } from "./activity";

const meta = {
  title: "components/Activity",
  component: Activity,
} satisfies Meta<typeof Activity>;

export default meta;

type Story = StoryObj<typeof meta>;

// Точные данные из design-system/project/components/Activity/preview.html.
const MONTHS = [
  "фев",
  "",
  "",
  "",
  "мар",
  "",
  "",
  "",
  "",
  "апр",
  "",
  "",
  "",
  "май",
  "",
  "",
  "",
  "июн",
  "",
  "",
  "",
  "",
  "июл",
  "",
  "",
  "",
  "авг",
  "",
  "",
  "",
  "",
  "сен",
  "",
  "",
  "",
  "окт",
  "",
  "",
  "",
] as const;

const LEVELS = [
  2, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 2, 0, 0, 3, 0, 1, 1, 1, 0, 0, 4, 1, 0, 2, 0,
  0, 3, 1, 0, 1, 1, 2, 0, 0, 3, 3, 3, 2, 1, 1, 0, 3, 0, 0, 0, 3, 0, 0, 1, 4, 0,
  2, 3, 0, 1, 1, 3, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  2, 2, 0, 0, 2, 0, 0, 0, 2, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 1, 0, 2, 0, 1, 0, 0, 3, 0, 2, 0, 0, 1, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 3,
  0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0, 2,
  0, 0, 0, 0, 2, 0, 1, 2, 0, 1, 0, 0, 2, 0, 0, 1, 0, 2, 3, 1, 2, 3, 2, 0, 2, 0,
  2, 2, 3, 0, 0, 2, 0, 0, 2, 3, 0, 1, 3, 2, 2, 1, 4, 0, 1, 0, 1, 2, 4, 0, 0, 0,
  2, 1, 1, 1, 1, 0, 0, 0, 1,
] as const;

export const Grid: Story = {
  args: {
    days: ["Пн", "", "Ср", "", "Пт", "", ""],
    months: MONTHS,
    cells: LEVELS.map((level) => ({ level })),
    lessLabel: "Меньше",
    moreLabel: "Больше",
  },
};
