import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { Tile, type TileSize } from "@/components/ui/tile";

const meta = {
  title: "components/Tile",
  component: Tile,
  decorators: [
    (Story) => (
      <div className="flex">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tile>;

export default meta;

type Story = StoryObj<typeof meta>;

function makeVariant(size: TileSize, variant: string): Story {
  switch (variant) {
    case "info":
      return {
        args: {
          size,
          color: "var(--info)",
          tint: "var(--info-tint)",
          children: "К",
        },
      };
    case "accent":
      return {
        args: {
          size,
          color: "var(--accent-ink)",
          tint: "var(--accent-tint)",
          children: "В",
        },
      };
    case "folder":
      return {
        args: {
          size,
          color: "var(--muted)",
          tint: "var(--fill)",
          children: <Icon name="folder" size={size >= 32 ? "lg" : "md"} />,
        },
      };
    case "unread":
      return {
        args: {
          size,
          color: "var(--info)",
          tint: "var(--info-tint)",
          unread: true,
          children: "Д",
        },
      };
    default:
      return {
        args: {
          size,
          color: "var(--accent-ink)",
          tint: "var(--accent-tint)",
          children: "В",
        },
      };
  }
}

export const Size18Accent: Story = makeVariant(18, "accent");
export const Size36Info: Story = makeVariant(36, "info");
export const Size36Accent: Story = makeVariant(36, "accent");
export const Size36Folder: Story = makeVariant(36, "folder");
export const Size36Unread: Story = makeVariant(36, "unread");
export const Size52Accent: Story = makeVariant(52, "accent");
