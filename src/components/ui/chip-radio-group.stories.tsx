import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChipRadioGroup } from "@/components/ui/chip-radio-group";

const meta = {
  title: "components/ui/ChipRadioGroup",
  component: ChipRadioGroup,
  args: {
    label: "Категория",
    value: "research",
    onValueChange: () => {},
    options: [
      { value: "research", label: "Исследование" },
      { value: "draft", label: "Черновик" },
      { value: "review", label: "Проверка" },
    ],
  },
} satisfies Meta<typeof ChipRadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Selected: Story = {};
