import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  AGENT_AVATAR_HUES,
  AGENT_ICON_EMOJIS,
  AGENT_ICON_GLYPHS,
} from "@/entities/agent/model/avatar";

import { IconPicker } from "./icon-picker";

const noop = () => {};

const BASE_MODES = [
  { value: "letter", label: "Буква" },
  { value: "glyph", label: "Знак" },
  { value: "emoji", label: "Эмодзи" },
] as const;

const meta = {
  title: "components/IconPicker",
  component: IconPicker,
} satisfies Meta<typeof IconPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Letter: Story = {
  args: {
    mode: "letter",
    ariaLabel: "Выбор буквы и цвета",
    modes: BASE_MODES,
    letter: "А",
    onLetterChange: noop,
    showPreviewTile: true,
    hues: AGENT_AVATAR_HUES,
    selectedHue: "amber",
  },
};

export const Glyph: Story = {
  args: {
    mode: "glyph",
    ariaLabel: "Выбор знака и цвета",
    modes: BASE_MODES,
    glyphs: AGENT_ICON_GLYPHS,
    selectedGlyph: "book",
    hues: AGENT_AVATAR_HUES,
    selectedHue: "amber",
  },
};

export const Emoji: Story = {
  args: {
    mode: "emoji",
    ariaLabel: "Выбор эмодзи и цвета",
    modes: BASE_MODES,
    emojis: AGENT_ICON_EMOJIS,
    selectedEmoji: "🦉",
    hues: AGENT_AVATAR_HUES,
    selectedHue: "amber",
  },
};

export const Photo: Story = {
  args: {
    mode: "photo",
    ariaLabel: "Загрузка фото",
    onPhotoUpload: noop,
  },
};
