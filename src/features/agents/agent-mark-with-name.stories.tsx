import type { Meta, StoryObj } from "@storybook/react-vite";

import { AgentMark } from "@/features/agents/glyphs";

const meta = {
  title: "features/agents/AgentMarkWithName",
  parameters: { layout: "centered" },
} satisfies Meta;

export default meta;

type Story = StoryObj;

/** Плитка агента и имя в одной строке, как в ListRow и AgentPicker. */
export const Rest: Story = {
  render: () => (
    <div className="flex h-[var(--row-h)] max-w-[280px] items-center gap-2 px-2">
      <AgentMark glyph="book" hue={210} size="sm" />
      <span className="min-w-0 flex-1 truncate text-sm text-ink">
        Универсальный
      </span>
    </div>
  ),
};