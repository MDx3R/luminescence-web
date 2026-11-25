import type { Meta, StoryObj } from "@storybook/react-vite";

import { NativeSelect } from "@/components/ui/native-select";

const meta = {
  title: "components/ui/NativeSelect",
  component: NativeSelect,
  args: {
    "aria-label": "Модель",
    className: "w-[320px]",
    defaultValue: "auto",
    children: (
      <>
        <option value="auto">Auto</option>
        <option value="precise">Точная</option>
      </>
    ),
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Rest: Story = {};
