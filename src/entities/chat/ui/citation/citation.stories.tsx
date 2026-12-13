import type { Meta, StoryObj } from "@storybook/react-vite";

import { Citation } from "./citation";

const meta = {
  title: "components/Citation",
  component: Citation,
} satisfies Meta<typeof Citation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Badge: Story = {
  decorators: [
    (Story) => (
      <div className="flex">
        <Story />
      </div>
    ),
  ],
  args: {
    mode: "badge",
    index: 1,
  },
};

export const Card: Story = {
  args: {
    mode: "card",
    tone: "info",
    title: "Что такое RAG — сохранённая страница",
    quote: (
      <>
        RAG <mark>заметно снижает</mark> долю выдуманных фактов по сравнению с
        ответами без поиска.
      </>
    ),
  },
};
