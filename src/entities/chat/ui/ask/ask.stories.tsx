import type { Meta, StoryObj } from "@storybook/react-vite";

import { Ask } from "./ask";

const noop = () => {};

const meta = {
  title: "components/Ask",
  component: Ask,
  decorators: [
    (Story) => (
      <div className="w-[var(--column-w)] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Ask>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleChoice: Story = {
  args: {
    step: 1,
    total: 2,
    onPrev: noop,
    onNext: noop,
    question:
      "За какой период брать публикации для обзора, если методичка уже задаёт рамку первой главы?",
    options: [
      {
        label: "Последние 3 года",
        sub: "2023–2026: RAG быстро меняется",
        recommended: true,
        selected: true,
        onSelect: noop,
      },
      {
        label: "Последние 5 лет",
        sub: "2021–2026",
        onSelect: noop,
      },
      {
        label:
          "Без ограничений по году, вместе с первыми работами 2020 года и более ранними обзорами",
        sub: "если в главе нужна история метода, а не только свежие статьи",
        onSelect: noop,
      },
    ],
    customPlaceholder: "Свой вариант…",
    onSkip: noop,
  },
};

export const MultiChoice: Story = {
  args: {
    multi: true,
    step: 2,
    total: 2,
    onPrev: noop,
    onNext: noop,
    question: "Где искать публикации?",
    options: [
      {
        label: "Источники папки",
        sub: "ML-курсовая · 12 документов",
        selected: true,
        onSelect: noop,
      },
      {
        label: "Интернет",
        sub: "arXiv, Google Scholar, eLibrary",
        selected: true,
        onSelect: noop,
      },
      {
        label:
          "Только рецензируемые статьи, без препринтов и без пересказов, у которых нет ссылки на сам обзор",
        sub: "arXiv остаётся в поиске, но не попадает в список источников",
        onSelect: noop,
      },
    ],
    customValue:
      "Брать и классические обзоры до 2020 года, если они задают метод, а свежие статьи ограничить 2023–2026, как в рекомендации",
    onCustomChange: noop,
    onSkip: noop,
    onSubmit: noop,
  },
};
