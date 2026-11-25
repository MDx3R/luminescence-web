import type { Meta, StoryObj } from "@storybook/react-vite";

import { Checkbox } from "@/components/ui/checkbox";

const meta = {
  title: "components/ui/Checkbox",
  component: Checkbox,
} satisfies Meta<typeof Checkbox>;

export default meta;

type Story = StoryObj<typeof meta>;

function Строка({
  checked,
  indeterminate,
}: {
  checked?: boolean;
  indeterminate?: boolean;
}) {
  return (
    <label className="inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] text-ui text-ink">
      <Checkbox checked={checked} indeterminate={indeterminate} />
      Label
    </label>
  );
}

export const Rest: Story = {
  render: () => <Строка />,
};

export const Selected: Story = {
  render: () => <Строка checked />,
};

export const Inherited: Story = {
  render: () => <Строка indeterminate />,
};
