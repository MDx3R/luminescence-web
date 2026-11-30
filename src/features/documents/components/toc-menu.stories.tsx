import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  TocPopover,
  type TocHeading,
} from "@/features/documents/components/toc-menu";

const meta = {
  title: "components/TocPopover",
  component: TocPopover,
} satisfies Meta<typeof TocPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

const headings: TocHeading[] = [
  { pos: 1, level: 1, text: "Глава 1. Обзор литературы" },
  { pos: 2, level: 2, text: "1.1 Постановка задачи" },
  { pos: 3, level: 2, text: "1.2 Применение в высшем образовании" },
  { pos: 4, level: 3, text: "Ограничения точности и цитирования" },
  { pos: 5, level: 2, text: "1.3 Сравнение подходов" },
];

export const Toc: Story = {
  args: {
    headings,
    currentPos: 3,
  },
};
