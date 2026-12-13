import type { Meta, StoryObj } from "@storybook/react-vite";

import { IconButton } from "@/components/ui/icon-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Tile } from "@/components/ui/tile";
import { Icon } from "@/shared/ui/icon";
import { WorkspaceHeader } from "@/shared/ui/workspace-header";

const meta = {
  title: "components/WorkspaceHeader",
  component: WorkspaceHeader,
} satisfies Meta<typeof WorkspaceHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

const viewOptions = [
  { value: "visual", label: "Визуальный режим", icon: "align-left" },
  { value: "raw", label: "Исходный Markdown", icon: "markdown" },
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
          className="w-auto flex-none"
          itemClassName="w-[var(--seg-h)] flex-none"
          disableTooltip
        />
        <IconButton
          size="md"
          label="Оглавление"
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="list" size="md" />
        </IconButton>
        <IconButton
          size="md"
          label="Чат папки"
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="panel-right" size="md" />
        </IconButton>
      </>
    ),
  },
};

export const FolderChat: Story = {
  args: {
    ariaLabel: "Обзор источников",
    sidebarOpen: true,
    breadcrumbs: ["ML-курсовая"],
    icon: "chat",
    title: "Обзор источников",
    className: "w-[1112px]",
    avatars: (
      <>
        <Tile
          size={18}
          color="var(--info)"
          tint="var(--info-tint)"
          className="text-[length:var(--text-tile-sm)]"
        >
          Р
        </Tile>
        <Tile
          size={18}
          color="var(--accent-ink)"
          tint="var(--accent-tint)"
          className="text-[length:var(--text-tile-sm)]"
        >
          Н
        </Tile>
      </>
    ),
    actions: (
      <IconButton
        size="md"
        label="Настройки чата"
        className="[&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="panel-right" size="md" />
      </IconButton>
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
      <IconButton
        size="md"
        label="Настройки чата"
        className="[&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="panel-right" size="md" />
      </IconButton>
    ),
  },
};

export const Source: Story = {
  args: {
    ariaLabel: "Систематический обзор RAG-систем.pdf",
    sidebarOpen: true,
    breadcrumbs: ["Источники"],
    tile: {
      letter: "P",
      color: "var(--danger)",
      tint: "var(--danger-tint)",
    },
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
          className="w-auto flex-none"
          itemClassName="w-[var(--seg-h)] flex-none"
          disableTooltip
        />
        <IconButton
          size="md"
          label="Оглавление"
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="list" size="md" />
        </IconButton>
      </>
    ),
  },
};

export const SourceUnsaved: Story = {
  args: {
    ariaLabel: "Систематический обзор RAG-систем.pdf",
    sidebarOpen: true,
    breadcrumbs: ["Источники"],
    tile: {
      letter: "P",
      color: "var(--danger)",
      tint: "var(--danger-tint)",
    },
    title: "Систематический обзор RAG-систем.pdf",
    statusSlot: (
      <span
        title="Есть несохранённые правки"
        className="inline-flex flex-none items-center justify-center text-subtle"
      >
        <Icon name="check" size="md" />
      </span>
    ),
    className: "w-[1112px]",
    actions: (
      <>
        <SegmentedControl
          label="Вид"
          options={viewOptions}
          value="visual"
          onValueChange={noop}
          className="w-auto flex-none"
          itemClassName="w-[var(--seg-h)] flex-none"
          disableTooltip
        />
        <IconButton
          size="md"
          label="Оглавление"
          className="[&_svg]:size-[var(--icon-md)]"
        >
          <Icon name="list" size="md" />
        </IconButton>
      </>
    ),
  },
};

export const ChatWaiting: Story = {
  args: {
    ariaLabel: "Обзор литературы по RAG",
    sidebarOpen: true,
    breadcrumbs: ["ML-курсовая"],
    icon: "chat",
    title: "Обзор литературы по RAG",
    statusSlot: (
      <span
        aria-label="Ждёт вашего ответа"
        className="inline-flex flex-none items-center justify-center"
      >
        <span
          aria-hidden="true"
          className="size-[var(--dot-size)] flex-none rounded-pill bg-wait"
        />
      </span>
    ),
    className: "w-[1112px]",
    actions: (
      <IconButton
        size="md"
        label="Настройки чата"
        className="[&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="panel-right" size="md" />
      </IconButton>
    ),
  },
};

export const Agent: Story = {
  args: {
    ariaLabel: "Аналитик литературы",
    sidebarOpen: true,
    breadcrumbs: ["Мои агенты"],
    tile: {
      letter: "А",
      color: "var(--accent-ink)",
      tint: "var(--accent-tint)",
    },
    title: "Аналитик литературы",
    savedLabel: "Сохранено",
    className: "w-[1112px]",
    actions: (
      <IconButton
        size="md"
        label="Ещё"
        className="[&_svg]:size-[var(--icon-md)]"
      >
        <Icon name="ellipsis-vertical" size="md" />
      </IconButton>
    ),
  },
};
