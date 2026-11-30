import type { Meta, StoryObj } from "@storybook/react-vite";

import { AccountMenuPanel } from "@/features/profile/components/account-menu";

const meta = {
  title: "components/AccountMenu",
  component: AccountMenuPanel,
} satisfies Meta<typeof AccountMenuPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Menu: Story = {
  args: {
    initial: "Д",
    name: "Дмитрий",
    email: "dmitry@example.com",
    planName: "Plus",
    hoveredItem: "profile",
  },
};
