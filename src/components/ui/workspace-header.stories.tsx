import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { WorkspaceHeader } from "@/components/ui/workspace-header";

const meta = {
  title: "components/WorkspaceHeader",
  component: WorkspaceHeader,
} satisfies Meta<typeof WorkspaceHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

const viewOptions = [
  { value: "visual", label: "Визуальный режим", icon: "align-left" },
  { value: "markdown", label: "Исходный Markdown", icon: "markdown" },
] as const;

export const FolderDocument: Story = {
  args: {
    ariaLabel: "Глава 1. Обзор литературы.md",
    sidebarOpen: true,
    breadcrumbs: ["Главы"],
    icon: "document",
    title: "Глава 1. Обзор литературы.md",
    savedLabel: "Сохранено",
    className: "w-[1112px]",
    actions: (
      <>
        <SegmentedControl
          label="Вид"
          options={viewOptions}
          value="visual"
          onValueChange={noop}
          itemClassName="w-[var(--control-sm)] flex-none"
          disableTooltip
        />
        <IconButton size="md" label="Оглавление">
          <Icon name="list" size="lg" />
        </IconButton>
        <IconButton size="md" label="Чат папки">
          <Icon name="panel-right" size="lg" />
        </IconButton>
      </>
    ),
  },
};

export const LooseChat: Story = {
  args: {
    ariaLabel: "Как оформить список литературы",
    sidebarOpen: false,
    breadcrumbs: ["Без папки"],
    icon: "chat",
    title: "Как оформить список литературы",
    className: "w-[1392px]",
    actions: (
      <IconButton size="md" label="Настройки чата">
        <Icon name="panel-right" size="lg" />
      </IconButton>
    ),
  },
};

export const Source: Story = {
  args: {
    ariaLabel: "Систематический обзор RAG-систем.pdf",
    sidebarOpen: true,
    breadcrumbs: ["Источники"],
    icon: "document",
    title: "Систематический обзор RAG-систем.pdf",
    savedLabel: "Все правки сохранены",
    className: "w-[1112px]",
    actions: (
      <>
        <SegmentedControl
          label="Вид"
          options={viewOptions}
          value="visual"
          onValueChange={noop}
          itemClassName="w-[var(--control-sm)] flex-none"
          disableTooltip
        />
        <IconButton size="md" label="Оглавление">
          <Icon name="list" size="lg" />
        </IconButton>
        <IconButton size="md" label="Настройки источника">
          <Icon name="sliders-horizontal" size="lg" />
        </IconButton>
      </>
    ),
  },
};

export const Preset: Story = {
  args: {
    ariaLabel: "Аналитик литературы",
    sidebarOpen: true,
    breadcrumbs: ["Пресеты"],
    tile: {
      letter: "А",
      color: "var(--amber)",
      tint: "var(--amber-tint)",
    },
    title: "Аналитик литературы",
    savedLabel: "Сохранено",
    className: "w-[1112px]",
    actions: (
      <>
        <IconButton size="md" label="Новый чат с пресетом">
          <Icon name="pencil" size="lg" />
        </IconButton>
        <IconButton size="md" label="Ещё">
          <Icon name="ellipsis" size="lg" />
        </IconButton>
      </>
    ),
  },
};
