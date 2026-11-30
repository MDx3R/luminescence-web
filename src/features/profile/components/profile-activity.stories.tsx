import type { Meta, StoryObj } from "@storybook/react-vite";

import { ActivityGrid } from "@/features/profile/components/profile-activity";

const meta = {
  title: "components/Activity",
  component: ActivityGrid,
} satisfies Meta<typeof ActivityGrid>;

export default meta;

type Story = StoryObj<typeof meta>;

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
  "ноя",
];

// Точный массив уровней из design-system/project/components/Activity/preview.html
const LEVELS = [
  2, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 2, 0, 0, 3, 0, 1, 1, 1, 0, 0, 4, 1, 0, 2, 0,
  0, 3, 1, 0, 1, 1, 2, 0, 0, 3, 3, 3, 2, 1, 1, 0, 3, 0, 0, 0, 3, 0, 0, 1, 4, 0,
  2, 3, 0, 1, 1, 3, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  2, 2, 0, 0, 2, 0, 0, 0, 2, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 1, 0, 2, 0, 1, 0, 0, 3, 0, 2, 0, 0, 1, 2, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 3,
  0, 0, 0, 0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 2, 0, 2, 0, 0, 0, 0, 2, 0, 1, 2, 0, 1, 0, 0, 2, 0, 0, 1, 0, 2, 3, 1,
  2, 3, 2, 0, 2, 0, 2, 2, 3, 0, 0, 2, 0, 0, 2, 3, 0, 1, 3, 2, 2, 1, 4, 0, 1, 0,
  1, 2, 4, 0, 0, 0, 2, 1, 1, 1, 1, 0, 0, 0, 1,
];

export const Grid: Story = {
  args: {
    months: MONTHS,
    cells: LEVELS.map((level) => ({ level })),
  },
};
