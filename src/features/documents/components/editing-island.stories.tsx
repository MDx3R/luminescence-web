import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  EditingIsland,
  EditingSelection,
} from "@/features/documents/components/editing-island";

const meta = {
  title: "components/EditingIsland",
  component: EditingIsland,
} satisfies Meta<typeof EditingIsland>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Selection: Story = {
  render: () => (
    <div className="pt-3">
      <EditingSelection
        before="Методы "
        selected="извлечения с дополненной генерацией"
        after=" показывают устойчивый рост качества ответов."
      />
    </div>
  ),
};

export const Toolbar: Story = {};
