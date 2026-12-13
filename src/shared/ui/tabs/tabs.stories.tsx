import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tabs, TabsList, TabsTab } from "@/shared/ui/tabs";

const meta = {
  title: "components/Tabs",
  component: Tabs,
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Underline: Story = {
  render: () => (
    <Tabs
      defaultValue="overview"
      className="w-[calc(var(--panel-w)+var(--space-10))]"
    >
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
    <Tabs value={null} className="w-[82px]">
      <TabsList aria-label="Состояние наведения">
        <TabsTab value="instructions">Инструкции</TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Focus: Story = {
  render: () => (
    <Tabs value={null}>
      <TabsList aria-label="Состояние фокуса">
        <TabsTab value="access">Доступ</TabsTab>
      </TabsList>
    </Tabs>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Tabs value={null}>
      <TabsList aria-label="Отключённая вкладка">
        <TabsTab value="archive" disabled>
          Архив
        </TabsTab>
      </TabsList>
    </Tabs>
  ),
};
