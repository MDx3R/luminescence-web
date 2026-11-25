import type { Meta, StoryObj } from "@storybook/react-vite";

import { RadioCard, RadioCardGroup } from "@/components/ui/radio-card";

const meta = {
  title: "components/ui/RadioCard",
  component: RadioCard,
} satisfies Meta<typeof RadioCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Selected: Story = {
  args: { value: "blank", children: "С нуля" },
  render: () => (
    <RadioCardGroup
      label="Основа"
      value="blank"
      onValueChange={() => {}}
      className="w-[420px]"
    >
      <RadioCard value="blank">
        <span className="text-ui-row">С нуля</span>
      </RadioCard>
      <RadioCard value="copy">
        <span className="text-ui-row">Из копирования</span>
      </RadioCard>
    </RadioCardGroup>
  ),
};
