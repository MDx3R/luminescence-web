import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { Tile, type TileSize } from "@/components/ui/tile";
import { IconPickerPanel } from "@/features/agents/glyphs";

const meta = {
  title: "components/IconPicker",
  component: IconPickerPanel,
} satisfies Meta<typeof IconPickerPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

const sizes: TileSize[] = [18, 24, 36, 52];
const noop = () => {};

export const LetterAndGlyph: Story = {
  args: {
    value: {
      mark: "glyph",
      glyph: "book",
      hue: 3,
      letters: "А",
      emoji: "🦉",
    },
    onChange: noop,
  },
  render: () => (
    <div className="flex items-start gap-[var(--space-8)]">
      <div className="flex flex-col gap-[var(--space-3)]">
        <div className="flex items-center gap-3.5">
          {sizes.map((size) => (
            <Tile
              key={`letter-${size}`}
              size={size}
              color="var(--amber)"
              tint="var(--amber-tint)"
              className={size === 36 ? "leading-[1.5]" : undefined}
            >
              А
            </Tile>
          ))}
        </div>
        <div className="flex items-center gap-3.5">
          {sizes.map((size) => (
            <Tile
              key={`shield-${size}`}
              size={size}
              color="var(--csv)"
              tint="var(--csv-tint)"
            >
              <Icon
                name="shield-check"
                size={size === 18 ? "sm" : size === 24 ? "md" : "lg"}
              />
            </Tile>
          ))}
        </div>
        <div className="flex items-center gap-3.5">
          {sizes.map((size) => (
            <Tile
              key={`emoji-${size}`}
              size={size}
              color="var(--amber)"
              tint="var(--amber-tint)"
            >
              <span
                className={
                  size === 18
                    ? "text-[12px] leading-none"
                    : size === 24
                      ? "text-[15px] leading-none"
                      : size === 36
                        ? "text-[20px] leading-none"
                        : "text-[28px] leading-none"
                }
              >
                🦉
              </span>
            </Tile>
          ))}
        </div>
        <div className="flex items-center gap-3.5">
          {sizes.map((size) => (
            <Tile
              key={`compass-${size}`}
              size={size}
              color="var(--teal)"
              tint="var(--teal-tint)"
            >
              <Icon
                name="compass"
                size={size === 18 ? "sm" : size === 24 ? "md" : "lg"}
              />
            </Tile>
          ))}
        </div>
      </div>

      <IconPickerPanel
        initialTab="glyph"
        value={{
          mark: "glyph",
          glyph: "book",
          hue: 3,
          letters: "А",
          emoji: "🦉",
        }}
        onChange={noop}
      />

      <IconPickerPanel
        initialTab="emoji"
        value={{
          mark: "emoji",
          glyph: "book",
          hue: 3,
          letters: "А",
          emoji: "🦉",
        }}
        onChange={noop}
      />
    </div>
  ),
};
