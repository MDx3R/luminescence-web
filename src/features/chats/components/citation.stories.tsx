import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  CitationButton,
  CitationCard,
} from "@/features/chats/components/citation";

const meta = {
  title: "components/Citation",
  component: CitationCard,
} satisfies Meta<typeof CitationCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Inline: Story = {
  args: {
    citation: 1,
    title: "Что такое RAG",
    quote: "RAG снижает долю выдуманных фактов.",
  },
  render: () => (
    <p className="m-0 max-w-[560px] text-doc-body text-ink">
      Гибридный поиск повышает полноту на 12–18% по сравнению с чисто векторным{" "}
      <CitationButton citation={1} showTooltip={false} />
      {""}
      <CitationButton citation={3} showTooltip={false} />, однако требует
      настройки весов <CitationButton citation={4} showTooltip={false} />.
    </p>
  ),
};

export const Cards: Story = {
  args: {
    citation: 1,
    title: "Что такое RAG — сохранённая страница",
    quote: "",
  },
  render: () => (
    <div className="mt-[var(--space-4)] flex flex-col items-start gap-[var(--space-4)]">
      <CitationCard
        citation={1}
        title="Что такое RAG — сохранённая страница"
        quote={
          <>
            RAG <mark className="bg-highlight text-inherit">заметно снижает</mark>{" "}
            долю выдуманных фактов по сравнению с ответами без поиска.
          </>
        }
      />
      <CitationCard
        citation={4}
        external
        title="Lewis et al. Retrieval-Augmented Generation"
        quote={
          <>
            Поиск перед ответом{" "}
            <mark className="bg-highlight text-inherit">повышает полноту</mark>,
            но веса нужно подбирать.
          </>
        }
      />
    </div>
  ),
};
