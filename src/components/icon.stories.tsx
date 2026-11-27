import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { Tile, type TileSize } from "@/components/ui/tile";

const meta = {
  title: "components/Icon",
  component: Icon,
  args: {
    name: "folder",
    size: "lg",
  },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Logo: Story = {
  args: { name: "logo-dot", size: "sm" },
};

export const Blob: Story = {
  args: { name: "quick-actions", size: "md" },
};

type EntityKind = "analyst" | "folder" | "pdf";

const ENTITIES: Record<
  EntityKind,
  { mark: string; label: string; color: string; tint: string; ext?: boolean }
> = {
  analyst: {
    mark: "А",
    label: "Аналитик",
    color: "var(--accent-ink)",
    tint: "var(--accent-tint)",
  },
  folder: {
    mark: "M",
    label: "ML-курсовая",
    color: "var(--accent-ink)",
    tint: "var(--accent-tint)",
  },
  pdf: {
    mark: "PDF",
    label: "Обзор",
    color: "var(--danger)",
    tint: "var(--danger-tint)",
    ext: true,
  },
};

function makePair(
  size: TileSize,
  gapClass: string,
  textClass: string,
  entity: EntityKind,
  radius?: "check"
): Story {
  const item = ENTITIES[entity];
  return {
    render: () => (
      <span className={`inline-flex items-center text-ink ${gapClass}`}>
        <Tile
          size={size}
          ext={item.ext}
          color={item.color}
          tint={item.tint}
          radius={radius}
        >
          {item.mark}
        </Tile>
        <span className={textClass}>{item.label}</span>
      </span>
    ),
  };
}

export const Icon18UiTitleFolder: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[var(--space-2)] text-ink">
      <Icon name="folder" size="lg" className="text-muted" />
      <span className="text-ui-title">Папка</span>
    </span>
  ),
};

export const Icon18UiFolder: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[var(--space-2)] text-ink">
      <Icon name="folder" size="lg" className="text-muted" />
      <span className="text-ui">Папка</span>
    </span>
  ),
};

export const Icon16UiRowFolder: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[var(--space-2)] text-ink">
      <Icon name="folder" size="md" className="text-muted" />
      <span className="text-ui-row">Папка</span>
    </span>
  ),
};

export const Icon12ChipMore: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[var(--space-1)] text-ink">
      <Icon name="chevron-right" size="sm" className="text-muted" />
      <span className="text-[12px] leading-[1.35]">Ещё</span>
    </span>
  ),
};

export const Tile18Chip12Analyst: Story = makePair(
  18,
  "gap-[var(--space-1)]",
  "text-[12px] leading-[1.35]",
  "analyst"
);
export const Tile18Chip12Folder: Story = makePair(
  18,
  "gap-[var(--space-1)]",
  "text-[12px] leading-[1.35]",
  "folder"
);
export const Tile18Chip12Pdf: Story = makePair(
  18,
  "gap-[var(--space-1)]",
  "text-[12px] leading-[1.35]",
  "pdf"
);

export const Tile18Row14Analyst: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "analyst"
);
export const Tile18Row14Folder: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "folder"
);
export const Tile18Row14Pdf: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "pdf"
);

export const Tile18Path16Analyst: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[16px] leading-[1.4] font-medium",
  "analyst"
);
export const Tile18Path16Folder: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[16px] leading-[1.4] font-medium",
  "folder"
);
export const Tile18Path16Pdf: Story = makePair(
  18,
  "gap-[var(--space-2)]",
  "text-[16px] leading-[1.4] font-medium",
  "pdf"
);

export const Tile20Island14Analyst: Story = makePair(
  20,
  "gap-[var(--space-1-5)]",
  "text-[14px] leading-[1.4] font-medium",
  "analyst"
);
export const Tile20Island14Folder: Story = makePair(
  20,
  "gap-[var(--space-1-5)]",
  "text-[14px] leading-[1.4] font-medium",
  "folder"
);
export const Tile20Island14Pdf: Story = makePair(
  20,
  "gap-[var(--space-1-5)]",
  "text-[14px] leading-[1.4] font-medium",
  "pdf"
);

export const Tile20Header16Analyst: Story = makePair(
  20,
  "gap-[var(--space-2)]",
  "text-ui-title",
  "analyst",
  "check"
);
export const Tile20Header16Folder: Story = makePair(
  20,
  "gap-[var(--space-2)]",
  "text-ui-title",
  "folder",
  "check"
);
export const Tile20Header16Pdf: Story = makePair(
  20,
  "gap-[var(--space-2)]",
  "text-ui-title",
  "pdf",
  "check"
);

export const Tile22Row14Analyst: Story = makePair(
  22,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "analyst"
);
export const Tile22Row14Folder: Story = makePair(
  22,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "folder"
);
export const Tile22Row14Pdf: Story = makePair(
  22,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4]",
  "pdf"
);

export const Tile24Row14Analyst: Story = makePair(
  24,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4] font-medium",
  "analyst"
);
export const Tile24Row14Folder: Story = makePair(
  24,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4] font-medium",
  "folder"
);
export const Tile24Row14Pdf: Story = makePair(
  24,
  "gap-[var(--space-2)]",
  "text-[14px] leading-[1.4] font-medium",
  "pdf"
);

export const Tile32Name16Analyst: Story = makePair(
  32,
  "gap-[10px]",
  "text-[16px] leading-[1.4] font-medium",
  "analyst"
);
export const Tile32Name16Folder: Story = makePair(
  32,
  "gap-[10px]",
  "text-[16px] leading-[1.4] font-medium",
  "folder"
);
export const Tile32Name16Pdf: Story = makePair(
  32,
  "gap-[10px]",
  "text-[16px] leading-[1.4] font-medium",
  "pdf"
);

export const Tile36Create16Analyst: Story = makePair(
  36,
  "gap-[var(--space-3)]",
  "text-[16px] leading-[1.4]",
  "analyst"
);
export const Tile36Create16Folder: Story = makePair(
  36,
  "gap-[var(--space-3)]",
  "text-[16px] leading-[1.4]",
  "folder"
);
export const Tile36Create16Pdf: Story = makePair(
  36,
  "gap-[var(--space-3)]",
  "text-[16px] leading-[1.4]",
  "pdf"
);

export const Tile52Page16Analyst: Story = makePair(
  52,
  "gap-[var(--space-4)]",
  "text-[16px] leading-[1.4] font-semibold tracking-[-0.01em]",
  "analyst"
);
export const Tile52Page16Folder: Story = makePair(
  52,
  "gap-[var(--space-4)]",
  "text-[16px] leading-[1.4] font-semibold tracking-[-0.01em]",
  "folder"
);
export const Tile52Page16Pdf: Story = makePair(
  52,
  "gap-[var(--space-4)]",
  "text-[16px] leading-[1.4] font-semibold tracking-[-0.01em]",
  "pdf"
);

export const Tile24NameCaptionSources: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[10px] text-ink">
      <Tile size={24} color="var(--cite)" tint="var(--cite-tint)">
        <Icon name="sources" size="md" />
      </Tile>
      <span className="flex min-w-0 flex-col">
        <span className="text-[14px] leading-[1.4]">Источники</span>
        <span className="text-[12px] leading-[1.35] whitespace-nowrap text-subtle">
          <span className="text-cite">Теория</span>{" "}
          <span className="text-[#6d28d9]">#вуз/методички, #препринт</span>
        </span>
      </span>
    </span>
  ),
};

export const Tile24NameCaptionAgent: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[10px] text-ink">
      <Tile size={24} color="var(--accent)" tint="var(--accent-tint)">
        А
      </Tile>
      <span className="flex min-w-0 flex-col">
        <span className="text-[14px] leading-[1.4]">Оркестратор</span>
        <span className="text-[12px] leading-[1.35] whitespace-nowrap text-subtle">
          Аналитик литературы
        </span>
      </span>
    </span>
  ),
};

export const Tile24Picker: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[10px] text-ink">
      <Tile size={24} color="var(--accent-ink)" tint="var(--accent-tint)">
        А
      </Tile>
      <span className="flex min-w-0 flex-col">
        <span className="text-[14px] leading-[1.4] font-medium">
          Аналитик литературы
        </span>
        <span className="text-[12px] leading-[1.35] whitespace-nowrap text-muted">
          Обзор и библиография · Auto
        </span>
      </span>
    </span>
  ),
};

export const Tile24List: Story = {
  render: () => (
    <span className="inline-flex items-center gap-[10px] text-ink">
      <Tile size={24} color="var(--accent-ink)" tint="var(--accent-tint)">
        <Icon name="folder" size="md" />
      </Tile>
      <span className="flex min-w-0 flex-col">
        <span className="text-[14px] leading-[1.4] font-medium">
          Документы папки
        </span>
        <span className="text-[12px] leading-[1.35] whitespace-nowrap text-subtle">
          6 документов
        </span>
      </span>
    </span>
  ),
};
