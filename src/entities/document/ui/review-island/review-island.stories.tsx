import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { ReviewIsland } from "./review-island";

const noop = () => {};

const meta = {
  title: "components/ReviewIsland",
  component: ReviewIsland,
} satisfies Meta<typeof ReviewIsland>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reviewing: Story = {
  args: {
    mode: "reviewing",
    ariaLabel: "Разбор правок файла",
    agent: {
      tile: (
        <Tile size="xs" tone="accent">
          Н
        </Tile>
      ),
      name: "Глава 1 · 1 из 2",
    },
    count: "1 из 3",
    cleanView: false,
  },
};

export const FileChecked: Story = {
  args: {
    mode: "file-checked",
    ariaLabel: "Файл проверен",
    agent: {
      tile: (
        <Tile size="xs" tone="accent">
          Н
        </Tile>
      ),
      name: "Глава 1 · 1 из 2",
      showChevron: false,
    },
    doneLabel: "Файл проверен",
    nextFileLabel: "Следующий файл",
  },
};

export const AboveEdit: Story = {
  args: {
    mode: "above-edit",
    ariaLabel: "Действия над правкой",
  },
};

export const SuggestedEdit: Story = {
  args: {
    mode: "suggested-edit",
    ariaLabel: "Предложенная правка",
    agent: {
      tile: (
        <Tile size="xs" tone="amber">
          А
        </Tile>
      ),
      name: "Аналитик литературы",
    },
    onRetry: noop,
  },
};
