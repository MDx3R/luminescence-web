import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { Chip } from "./chip";

const meta = {
  title: "components/Chip",
  component: Chip,
} satisfies Meta<typeof Chip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Scope: Story = {
  args: {
    variant: "scope",
    leading: (
      <Tile size="xs" tone="success">
        С
      </Tile>
    ),
    onClose: () => {},
    closeLabel: "Искать везде",
    children: "Статья в журнал",
  },
};

export const Mention: Story = {
  args: {
    variant: "mention",
    children: "@Рецензент",
  },
};

export const Tag: Story = {
  args: {
    variant: "tag",
    children: "#методология",
  },
};
