import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { Tabs, TabsIconTab, TabsList, TabsTab } from "@/components/ui/tabs";

const meta = {
  title: "components/ui/Tabs",
  component: Tabs,
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Underline: Story = {
  render: () => (
    <Tabs defaultValue="main">
      <TabsList>
        <TabsTab value="main">Основное</TabsTab>
        <TabsTab value="params">Параметры</TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Icons: Story = {
  render: () => (
    <Tabs defaultValue="all">
      <TabsList variant="icons">
        <TabsIconTab value="all" label="Все">
          <Icon name="layout-grid" size="md" />
        </TabsIconTab>
        <TabsIconTab value="files" label="Файлы">
          <Icon name="file-text" size="md" />
        </TabsIconTab>
      </TabsList>
    </Tabs>
  ),
};

export const Pills: Story = {
  render: () => (
    <Tabs defaultValue="agents">
      <TabsList variant="pills">
        <TabsTab value="agents" variant="pills">
          Агенты
        </TabsTab>
        <TabsTab value="presets" variant="pills">
          Пресеты
        </TabsTab>
      </TabsList>
    </Tabs>
  ),
};
