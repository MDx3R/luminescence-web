import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  CommentAgentChip,
  CommentComposeCard,
  CommentHighlight,
  CommentThreadCard,
  SuggestedEditPill,
} from "@/features/documents/components/comment";

const meta = {
  title: "components/Comment",
  component: CommentComposeCard,
} satisfies Meta<typeof CommentComposeCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AgentChipEmpty: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <CommentComposeCard>
        <CommentAgentChip name="Аналитик литературы" />{" "}
        <span className="text-faint">Что сделать с фрагментом?</span>
      </CommentComposeCard>
    </div>
  ),
};

export const AgentChipFilled: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <CommentComposeCard>
        дополни содержание из{" "}
        <span className="whitespace-nowrap">
          источника X <CommentAgentChip name="Аналитик литературы" />
        </span>
      </CommentComposeCard>
    </div>
  ),
};

export const NoteEmpty: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <CommentHighlight>
        В образовательном контексте это особенно важно, потому что студентам
        нужны проверяемые ответы со ссылками на конкретные источники, а не
        просто правдоподобный текст.
      </CommentHighlight>
    </div>
  ),
};

export const NoteFilled: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <CommentHighlight>
        В образовательном контексте это особенно важно, потому что студентам
        нужны проверяемые ответы со ссылками на конкретные источники, а не
        просто правдоподобный текст.
      </CommentHighlight>
    </div>
  ),
};

export const Thread: Story = {
  args: { children: null },
  render: () => (
    <div className="w-[400px]">
      <CommentThreadCard
        messages={[
          {
            id: "1",
            initial: "Д",
            author: "Вы",
            when: "· сейчас",
            mention: "Аналитик литературы",
            text: "добавь пример из обзора",
          },
          {
            id: "2",
            initial: "А",
            author: "Аналитик литературы",
            when: "· сейчас",
            isAgent: true,
            text: "Предложил правку прямо в тексте — примите или отклоните.",
          },
        ]}
      />
    </div>
  ),
};

export const SuggestedEdit: Story = {
  args: { children: null },
  render: () => (
    <SuggestedEditPill tileInitial="А" agentName="Аналитик литературы" />
  ),
};
