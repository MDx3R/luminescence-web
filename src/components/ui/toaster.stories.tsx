import type { Meta, StoryObj } from "@storybook/react-vite";

import { Toaster } from "@/components/ui/toaster";
import { useToastStore } from "@/stores/toast";

const meta = {
  component: Toaster,
} satisfies Meta<typeof Toaster>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Пусто: Story = {
  play: async () => {
    useToastStore.setState({ toast: null });
  },
};

export const Снизу: Story = {
  play: async () => {
    useToastStore
      .getState()
      .showToast("Чат создан в «Без папки»", undefined, "bottom");
  },
};
