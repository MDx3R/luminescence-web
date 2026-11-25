import type { Meta, StoryObj } from "@storybook/react-vite";

import { Toaster } from "@/components/ui/toaster";
import { useToastStore } from "@/stores/toast";

const meta = {
  component: Toaster,
} satisfies Meta<typeof Toaster>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Галочка: Story = {
  play: async () => {
    useToastStore.getState().showToast("Чат создан в «Статья в журнал»");
  },
};

export const Отменить: Story = {
  play: async () => {
    useToastStore
      .getState()
      .showToast("Документ удалён", { label: "Отменить", onSelect: () => {} });
  },
};
