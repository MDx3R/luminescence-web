import type { Meta, StoryObj } from "@storybook/react-vite";

import { Checkbox } from "@/components/ui/checkbox";

const meta = {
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

export const Покой: Story = {
  render: () => <Строка />,
};

export const Выбрано: Story = {
  render: () => <Строка checked />,
};

export const Унаследовано: Story = {
  render: () => <Строка indeterminate />,
};
