import type { Meta, StoryObj } from "@storybook/react-vite";

import { FolderSettings } from "@/features/folders/components/folder-settings";

const meta = {
  title: "components/FolderSettings",
  component: FolderSettings,
} satisfies Meta<typeof FolderSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Settings: Story = {
  args: {
    name: "ML-курсовая",
    letter: "M",
    sourcesZone: "Теория",
    sourcesTags: "#вуз/методички, #препринт",
    orchestratorName: "Аналитик литературы",
    orchestratorLetter: "А",
    autocomplete: false,
  },
};
