import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";

const meta = {
  title: "components/Tabs",
  component: Tabs,
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Underline: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-[420px]">
      <TabsList aria-label="Раздел">
        <TabsTab value="overview">Обзор</TabsTab>
        <TabsTab value="instructions">Инструкции</TabsTab>
        <TabsTab value="sources">Источники</TabsTab>
        <TabsTab value="access">Доступ</TabsTab>
        <TabsTab value="archive" disabled>
          Архив
        </TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Hover: Story = {
  render: () => (
    <Tabs defaultValue="none">
      <TabsList className="border-0 p-0">
        <TabsTab value="instructions">Инструкции</TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Focus: Story = {
  render: () => (
    <Tabs defaultValue="none">
      <TabsList className="border-0 p-0">
        <TabsTab value="access">Доступ</TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Tabs defaultValue="none">
      <TabsList className="border-0 p-0">
        <TabsTab value="archive" disabled>
          Архив
        </TabsTab>
      </TabsList>
    </Tabs>
  ),
};
