import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  ModelAgentPage,
  ModelAutoOffCard,
  ModelCatalog,
  ModelQuickMenu,
  type ModelPickerGroup,
  type ModelPickerItem,
} from "@/features/models/components/model-picker";

const meta = {
  title: "components/ModelPicker",
  component: ModelQuickMenu,
} satisfies Meta<typeof ModelQuickMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

const quickItems: ModelPickerItem[] = [
  {
    id: "opus",
    providerLetter: "A",
    providerTone: "anthropic",
    name: "Claude Opus 5.5",
    description: "Anthropic · 1M · медленнее · $$$",
  },
  {
    id: "sonnet",
    providerLetter: "A",
    providerTone: "anthropic",
    name: "Claude Sonnet 5.5",
    description: "Anthropic · 1M · баланс · $$",
  },
  {
    id: "gpt5",
    providerLetter: "O",
    providerTone: "openai",
    name: "GPT-5",
    description: "OpenAI · 400K · $$$",
  },
];

const catalogGroups: ModelPickerGroup[] = [
  {
    label: "Недавние",
    items: [
      {
        id: "opus-recent",
        providerLetter: "A",
        providerTone: "anthropic",
        name: "Claude Opus 5.5",
        description: "1M · медленнее · $$$",
        badge: "reason",
      },
      {
        id: "sonnet-recent",
        providerLetter: "A",
        providerTone: "anthropic",
        name: "Claude Sonnet 5.5",
        description: "1M · баланс · $$",
      },
      {
        id: "gpt5-recent",
        providerLetter: "O",
        providerTone: "openai",
        name: "GPT-5",
        description: "400K · $$$",
        badge: "reason",
      },
    ],
  },
  {
    label: "Anthropic",
    items: [
      {
        id: "opus-an",
        providerLetter: "A",
        providerTone: "anthropic",
        name: "Claude Opus 5.5",
        description: "1M · медленнее · $$$",
        badge: "reason",
      },
      {
        id: "sonnet-an",
        providerLetter: "A",
        providerTone: "anthropic",
        name: "Claude Sonnet 5.5",
        description: "1M · баланс · $$",
      },
      {
        id: "haiku-an",
        providerLetter: "A",
        providerTone: "anthropic",
        name: "Claude Haiku 5.5",
        description: "200K · быстрая · $",
        badge: "fast",
      },
    ],
  },
];

const noop = () => {};

export const QuickMenu: Story = {
  args: {
    selectedId: "auto",
    items: quickItems,
  },
};

export const Catalog: Story = {
  args: {
    selectedId: "auto",
    items: quickItems,
  },
  render: () => (
    <ModelCatalog query="" showBack groups={catalogGroups} onShowMore={noop} />
  ),
};

export const SonnetSelected: Story = {
  args: {
    selectedId: "sonnet",
    items: quickItems,
  },
};

export const CatalogQuery: Story = {
  args: {
    selectedId: "sonnet",
    items: quickItems,
  },
  render: () => (
    <ModelCatalog
      query="sonnet"
      onShowMore={noop}
      groups={catalogGroups.map((group) => ({
        ...group,
        items: group.items.map((item) =>
          item.name === "Claude Sonnet 5.5"
            ? { ...item, selected: true }
            : item
        ),
      }))}
    />
  ),
};

export const AgentPage: Story = {
  args: {
    selectedId: "auto",
    items: quickItems,
  },
  render: () => (
    <ModelAgentPage
      autoModel
      reasoningDepth="auto"
      contextStrategy="summarize"
    />
  ),
};

export const AutoOff: Story = {
  args: {
    selectedId: "sonnet",
    items: quickItems,
  },
  render: () => <ModelAutoOffCard />,
};
