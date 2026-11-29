import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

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
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    await expect(canvas.getByRole("tab", { name: "Доступ" })).toHaveFocus();
    await userEvent.hover(canvas.getByRole("tab", { name: "Инструкции" }));
  },
};

export const Hover: Story = {
  render: () => (
    <Tabs defaultValue="none">
      <TabsList className="border-0 p-0">
        <TabsTab value="instructions">Инструкции</TabsTab>
      </TabsList>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole("tab", { name: "Инструкции" }));
  },
};

export const Focus: Story = {
  render: () => (
    <Tabs defaultValue="none">
      <TabsList className="border-0 p-0">
        <TabsTab value="access">Доступ</TabsTab>
      </TabsList>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole("tab", { name: "Доступ" })).toHaveFocus();
  },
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
