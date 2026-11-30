import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChatSettingsPanel } from "@/components/ui/panel";

const meta = {
  title: "components/Panel",
  component: ChatSettingsPanel,
} satisfies Meta<typeof ChatSettingsPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ChatSettings: Story = {
  args: {
    orchestratorName: "Научный руководитель",
    autoModel: true,
    reasoningDepth: "auto",
    contextStrategy: "summarize",
  },
};
