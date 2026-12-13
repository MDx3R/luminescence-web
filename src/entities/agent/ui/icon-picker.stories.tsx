import type { Meta, StoryObj } from "@storybook/react-vite";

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
    selectedHue: "amber",
  },
};

export const Glyph: Story = {
  args: {
    mode: "glyph",
    ariaLabel: "Выбор знака и цвета",
    modes: BASE_MODES,
    selectedGlyph: "book",
    selectedHue: "amber",
  },
};

export const Emoji: Story = {
  args: {
    mode: "emoji",
    ariaLabel: "Выбор эмодзи и цвета",
    modes: BASE_MODES,
    selectedEmoji: "🦉",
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
