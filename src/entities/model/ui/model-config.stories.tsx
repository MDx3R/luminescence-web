import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { ModelConfig } from "./model-config";

const noop = () => {};

const DEPTH_OPTIONS = [
  { value: "flex", label: "Гибкая" },
  { value: "low", label: "Низкая" },
  { value: "mid", label: "Средняя" },
  { value: "high", label: "Высокая" },
] as const;

const DEPTH_OPTIONS_AUTO = [
  { value: "flex", label: "Гибкая" },
  { value: "low", label: "Низкая", disabled: true },
  { value: "mid", label: "Средняя", disabled: true },
  { value: "high", label: "Высокая", disabled: true },
] as const;

const HISTORY_OPTIONS = [
  { value: "compress", label: "Сжимать" },
  { value: "window", label: "Окно" },
] as const;

const HISTORY_OPTIONS_AUTO = [
  { value: "compress", label: "Сжимать" },
  { value: "window", label: "Окно", disabled: true },
] as const;

const PARAMS = [
  {
    label: "Температура",
    value: "0.5",
    step: 0.1,
    min: 0,
    max: 2,
    onChange: noop,
  },
  {
    label: "Top-P",
    value: "0.95",
    step: 0.05,
    min: 0,
    max: 1,
    onChange: noop,
  },
  {
    label: "Макс. токенов",
    value: "4096",
    step: 256,
    min: 256,
    max: 32768,
    onChange: noop,
  },
] as const;

const SELECTED_MODEL = {
  tile: (
    <Tile size="md" tone="danger">
      A
    </Tile>
  ),
  name: "Claude Sonnet 5.5",
  sub: "Anthropic · 1M · баланс · $$",
  expanded: false,
  onSelect: noop,
};

const meta = {
  title: "components/ModelConfig",
  component: ModelConfig,
  decorators: [
    (Story, context) => (
      <div
        className={
          context.args.panel
            ? "w-[calc(var(--panel-w)-var(--space-8))] max-w-full"
            : "w-[var(--column-w)] max-w-full"
        }
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ModelConfig>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AutoOn: Story = {
  args: {
    auto: true,
    autoDesc: "Модель подбирается под каждый запрос",
    onToggleAuto: noop,
    depthOptions: DEPTH_OPTIONS_AUTO,
    depthValue: "flex",
    onDepthChange: noop,
    historyOptions: HISTORY_OPTIONS_AUTO,
    historyValue: "compress",
    onHistoryChange: noop,
    paramsOpen: false,
    onToggleParams: noop,
    params: PARAMS,
  },
};

export const Manual: Story = {
  args: {
    auto: false,
    autoDesc: "Модель подбирается под каждый запрос",
    onToggleAuto: noop,
    model: SELECTED_MODEL,
    depthOptions: DEPTH_OPTIONS,
    depthValue: "mid",
    onDepthChange: noop,
    historyOptions: HISTORY_OPTIONS,
    historyValue: "compress",
    onHistoryChange: noop,
    paramsOpen: false,
    onToggleParams: noop,
    params: PARAMS,
  },
};

export const ParamsOpen: Story = {
  args: {
    auto: false,
    autoDesc: "Модель подбирается под каждый запрос",
    onToggleAuto: noop,
    model: SELECTED_MODEL,
    depthOptions: DEPTH_OPTIONS,
    depthValue: "mid",
    onDepthChange: noop,
    historyOptions: HISTORY_OPTIONS,
    historyValue: "compress",
    onHistoryChange: noop,
    paramsOpen: true,
    onToggleParams: noop,
    params: PARAMS,
  },
};

export const Panel: Story = {
  args: {
    panel: true,
    auto: true,
    autoDesc: "Модель подбирается под каждый запрос",
    onToggleAuto: noop,
    depthOptions: DEPTH_OPTIONS_AUTO,
    depthValue: "flex",
    onDepthChange: noop,
    historyOptions: HISTORY_OPTIONS_AUTO,
    historyValue: "compress",
    onHistoryChange: noop,
    paramsOpen: false,
    onToggleParams: noop,
    params: PARAMS,
  },
};
