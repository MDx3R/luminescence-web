import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";

import { useChatPanelStore } from "@/features/documents/chat-panel/store";
import { ActivityBar } from "@/features/workspace/components/activity-bar";

function onPath(pathname: string) {
  return function PathDecorator(Story: () => ReactNode) {
    (globalThis as { __storyPath?: string }).__storyPath = pathname;
    useChatPanelStore.setState({ leftOpen: true });
    return <Story />;
  };
}

const meta = {
  title: "features/workspace/components/ActivityBar",
  component: ActivityBar,
} satisfies Meta<typeof ActivityBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Home: Story = {
  decorators: [onPath("/")],
};

export const Document: Story = {
  decorators: [onPath("/documents/chapter-1")],
};
