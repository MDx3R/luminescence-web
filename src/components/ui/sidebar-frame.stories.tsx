import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  FolderZonesSidebar,
  MyAgentsSidebarFrame,
  SidebarRailShell,
  SourcesSidebarFrame,
} from "@/components/ui/sidebar-frame";

const meta = {
  title: "components/Sidebar",
  component: SidebarRailShell,
} satisfies Meta<typeof SidebarRailShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Zones: Story = {
  args: {
    activeRail: "folders",
    children: (
      <FolderZonesSidebar
        folderName="ML-курсовая"
        folderLetter="M"
        runningLabel="Аналитик работает в «Идеи …»"
        zones={[
          { id: "agents", icon: "agents", label: "Агенты" },
          { id: "chats", icon: "chat-graph", label: "Чаты", active: true },
          { id: "documents", icon: "file-text", label: "Документы" },
        ]}
        listTitle="Чаты"
      />
    ),
  },
};

export const Sources: Story = {
  args: {
    activeRail: "sources",
    children: (
      <SourcesSidebarFrame
        zones={[
          { id: "areas", icon: "sources", label: "Области" },
          { id: "tags", icon: "hash", label: "Теги" },
          { id: "bases", icon: "database", label: "Базы знаний" },
          { id: "sources", icon: "list", label: "Источники", active: true },
        ]}
      />
    ),
  },
};

export const MyAgents: Story = {
  args: {
    activeRail: "agents",
    children: <MyAgentsSidebarFrame />,
  },
};
