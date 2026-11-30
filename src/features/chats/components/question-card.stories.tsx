import type { Meta, StoryObj } from "@storybook/react-vite";

import { AskView } from "@/features/chats/components/question-card";

const meta = {
  title: "components/Ask",
  component: AskView,
  decorators: [
    (Story) => (
      <div className="w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AskView>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

export const SingleChoice: Story = {
  args: {
    prompt:
      "За какой период брать публикации для обзора, если методичка уже задаёт рамку первой главы?",
    options: [
      {
        label: "Последние 3 года",
        recommended: true,
        subtitle: "2023–2026: RAG быстро меняется",
      },
      {
        label: "Последние 5 лет",
        subtitle: "2021–2026",
      },
      {
        label:
          "Без ограничений по году, вместе с первыми работами 2020 года и более ранними обзорами",
        subtitle:
          "если в главе нужна история метода, а не только свежие статьи",
      },
    ],
    selectedIndices: [0],
    custom: "",
    step: 0,
    total: 2,
    canPrev: false,
    canNext: true,
    onCustomChange: noop,
    onSelectOption: noop,
    onSkip: noop,
  },
};

export const MultiChoice: Story = {
  args: {
    prompt: "Где искать публикации?",
    multi: true,
    options: [
      {
        label: "Источники папки",
        subtitle: "ML-курсовая · 12 документов",
      },
      {
        label: "Интернет",
        subtitle: "arXiv, Google Scholar, eLibrary",
      },
      {
        label:
          "Только рецензируемые статьи, без препринтов и без пересказов, у которых нет ссылки на сам обзор",
        subtitle: "arXiv остаётся в поиске, но не попадает в список источников",
      },
    ],
    selectedIndices: [0, 1],
    custom:
      "Брать и классические обзоры до 2020 года, если они задают метод, а свежие статьи ограничить 2023–2026, как в рекомендации",
    step: 1,
    total: 2,
    canPrev: true,
    canNext: false,
    onCustomChange: noop,
    onSelectOption: noop,
    onSkip: noop,
    onSubmit: noop,
  },
};
