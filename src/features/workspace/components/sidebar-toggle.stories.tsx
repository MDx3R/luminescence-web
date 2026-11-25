import type { Meta, StoryObj } from "@storybook/react-vite";

import { SidebarToggle } from "@/features/workspace/components/sidebar-toggle";
import { useWorkspaceStore } from "@/stores/workspace";

const meta = {
  title: "features/workspace/components/SidebarToggle",
  component: SidebarToggle,
} satisfies Meta<typeof SidebarToggle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {
  play: async () => {
    useWorkspaceStore.setState({ sidebarOpen: false });
  },
};

export const Open: Story = {
  play: async () => {
    useWorkspaceStore.setState({ sidebarOpen: true });
  },
};
