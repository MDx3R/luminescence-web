import type { Meta, StoryObj } from "@storybook/react-vite";

import { ReviewIsland } from "@/features/documents/components/review-island";

const meta = {
  title: "components/ReviewIsland",
  component: ReviewIsland,
} satisfies Meta<typeof ReviewIsland>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Reviewing: Story = {
  args: {
    tileInitial: "Н",
    fileLabel: "Глава 1 · 1 из 2",
    positionLabel: "1 из 3",
  },
};

export const FileChecked: Story = {
  args: {
    tileInitial: "Н",
    fileLabel: "Глава 1 · 1 из 2",
    checked: true,
  },
};
