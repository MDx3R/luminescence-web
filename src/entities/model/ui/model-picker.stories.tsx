import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { ModelPicker, type ModelPickerItem } from "./model-picker";

const noop = () => {};

const OPUS_ITEM: ModelPickerItem = {
  id: "opus",
  tile: (
    <Tile size="md" tone="danger">
      A
    </Tile>
  ),
  name: "Claude Opus 5.5",
  sub: "Anthropic · 1M · медленнее · $$$",
};

const SONNET_ITEM: ModelPickerItem = {
  id: "sonnet",
  tile: (
    <Tile size="md" tone="danger">
      A
    </Tile>
  ),
  name: "Claude Sonnet 5.5",
  sub: "Anthropic · 1M · баланс · $$",
};

const GPT5_ITEM: ModelPickerItem = {
  id: "gpt5",
  tile: (
    <Tile size="md" tone="success">
      O
    </Tile>
  ),
  name: "GPT-5",
  sub: "OpenAI · 400K · $$$",
};

const QUICK_MODELS: readonly ModelPickerItem[] = [
  OPUS_ITEM,
  SONNET_ITEM,
  GPT5_ITEM,
];

const CATALOG_FILTERS = [
  { id: "all", label: "Все", active: true },
  { id: "reason", label: "Рассуждения" },
  { id: "fast", label: "Быстрые" },
] as const;

const meta = {
  title: "components/ModelPicker",
  component: ModelPicker,
} satisfies Meta<typeof ModelPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const QuickMenu: Story = {
  args: {
    ariaLabel: "Модель ответа",
    autoOption: {
      name: "Auto",
      sub: "Модель подбирается под каждый запрос",
      selected: true,
    },
    models: QUICK_MODELS,
    allModelsAction: { label: "Все модели", onClick: noop },
    thinkingToggle: {
      label: "Расширенное мышление",
      checked: true,
      onChange: noop,
    },
  },
};

export const Catalog: Story = {
  args: {
    mode: "catalog",
    ariaLabel: "Каталог моделей",
    onBack: noop,
    onQueryChange: noop,
    filters: CATALOG_FILTERS,
    groups: [
      {
        title: "Недавние",
        items: [
          {
            id: "r-opus",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Opus 5.5",
            sub: "1M · медленнее · $$$",
            tag: { label: "рассуждения", tone: "reason" },
          },
          {
            id: "r-sonnet",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Sonnet 5.5",
            sub: "1M · баланс · $$",
          },
          {
            id: "r-gpt5",
            tile: (
              <Tile size="md" tone="success">
                O
              </Tile>
            ),
            name: "GPT-5",
            sub: "400K · $$$",
            tag: { label: "рассуждения", tone: "reason" },
          },
        ],
      },
      {
        title: "Anthropic",
        items: [
          {
            id: "a-opus",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Opus 5.5",
            sub: "1M · медленнее · $$$",
            tag: { label: "рассуждения", tone: "reason" },
          },
          {
            id: "a-sonnet",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Sonnet 5.5",
            sub: "1M · баланс · $$",
          },
          {
            id: "a-haiku",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Haiku 5.5",
            sub: "200K · быстрая · $",
            tag: { label: "быстрая", tone: "fast" },
          },
        ],
      },
    ],
    moreAction: { label: "Показать больше", onClick: noop },
    configureAction: { label: "Настроить модель", onClick: noop },
  },
};

export const SonnetSelected: Story = {
  args: {
    ariaLabel: "Модель ответа, выбрана Claude Sonnet 5.5",
    autoOption: {
      name: "Auto",
      sub: "Модель подбирается под каждый запрос",
      selected: false,
    },
    models: [OPUS_ITEM, { ...SONNET_ITEM, selected: true }, GPT5_ITEM],
    allModelsAction: { label: "Все модели", onClick: noop },
    thinkingToggle: {
      label: "Расширенное мышление",
      checked: true,
      onChange: noop,
    },
  },
};

export const CatalogQuery: Story = {
  args: {
    mode: "catalog",
    ariaLabel: "Каталог моделей, запрос sonnet, выбрана Claude Sonnet 5.5",
    query: "sonnet",
    onQueryChange: noop,
    filters: CATALOG_FILTERS,
    groups: [
      {
        title: "Недавние",
        items: [
          {
            id: "q-r-sonnet",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Sonnet 5.5",
            sub: "1M · баланс · $$",
            selected: true,
          },
        ],
      },
      {
        title: "Anthropic",
        items: [
          {
            id: "q-a-sonnet",
            tile: (
              <Tile size="md" tone="danger">
                A
              </Tile>
            ),
            name: "Claude Sonnet 5.5",
            sub: "1M · баланс · $$",
            selected: true,
          },
        ],
      },
    ],
    configureAction: { label: "Настроить модель", onClick: noop },
  },
};
