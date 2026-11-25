import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";

import { Switch } from "@/components/ui/switch";

const meta = {
  title: "components/ui/Switch",
  component: Switch,
} satisfies Meta<typeof Switch>;

export default meta;

type Story = StoryObj<typeof meta>;

function Строка({
  checked,
  disabled,
}: {
  checked?: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="inline-flex h-[var(--row-h)] items-center gap-[var(--space-2)] text-ui text-ink">
      <Switch checked={checked} disabled={disabled} />
      Label
    </label>
  );
}

export const Off: Story = {
  render: () => <Строка />,
};

export const On: Story = {
  render: () => <Строка checked />,
};

export const Hover: Story = {
  render: () => <Строка />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("switch"));
  },
};
