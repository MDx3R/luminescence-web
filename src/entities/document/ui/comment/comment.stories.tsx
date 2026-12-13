import type { Meta, StoryObj } from "@storybook/react-vite";

import { Tile } from "@/shared/ui/tile";

import { Comment, CommentPin } from "./comment";

const noop = () => {};

const meta = {
  title: "components/Comment",
  component: Comment,
} satisfies Meta<typeof Comment>;

export default meta;
type Story = StoryObj<typeof meta>;

const cardDecorator: Story["decorators"] = [
  (Story) => (
    <div className="w-[var(--comment-w)] max-w-full">
      <Story />
    </div>
  ),
];

export const NoteEmpty: Story = {
  decorators: cardDecorator,
  args: {
    "aria-label": "Заметка к фрагменту",
    multiline: true,
    isNote: true,
    placeholder: "Заметка к фрагменту. @ — позвать агента",
    sendTip: "Сохранить заметку · Enter",
    onSend: noop,
  },
};

export const NoteFilled: Story = {
  decorators: cardDecorator,
  args: {
    "aria-label": "Заметка к фрагменту",
    multiline: true,
    isNote: true,
    value: "проверить, что ссылки ведут на обзор, а не на пересказ",
    onChange: noop,
    sendTip: "Сохранить заметку · Enter",
    onSend: noop,
  },
};

export const Thread: Story = {
  decorators: cardDecorator,
  args: {
    mode: "thread",
    quote: "RAG заметно снижает долю выдуманных фактов",
    onResolve: noop,
    onMore: noop,
    moreRepliesLabel: "Показать 3 ответа",
    onShowMoreReplies: noop,
    "aria-label": "Комментарии к фрагменту",
    messages: [
      {
        avatar: (
          <Tile size="sm" tone="folder">
            Д
          </Tile>
        ),
        author: "Вы",
        time: "2 мин",
        mention: "@Аналитик литературы",
        text: "добавь пример из обзора",
      },
      {
        avatar: (
          <Tile size="sm" tone="wait">
            А
          </Tile>
        ),
        author: "Аналитик литературы",
        time: "сейчас",
        text: "Предложил правку прямо в тексте — примите или отклоните.",
      },
    ],
  },
};

export const Working: Story = {
  decorators: cardDecorator,
  args: {
    mode: "thread",
    quote: "снижает долю выдуманных фактов по сравнению с ответами без поиска",
    onResolve: noop,
    onMore: noop,
    status: "working",
    agent: {
      name: "Аналитик литературы",
      tile: (
        <Tile size="sm" tone="wait">
          А
        </Tile>
      ),
      task: "Ищет пример в обзоре 2024 года…",
    },
    "aria-label": "Комментарий в работе",
    messages: [
      {
        avatar: (
          <Tile size="sm" tone="folder">
            Д
          </Tile>
        ),
        author: "Вы",
        time: "сейчас",
        mention: "@Аналитик литературы",
        text: "добавь конкретную цифру из обзора",
      },
    ],
  },
};

export const AgentMention: Story = {
  decorators: cardDecorator,
  args: {
    "aria-label": "Комментарий агенту",
    mention: "@Аналитик литературы",
    value: "уточни методологию",
    onSend: noop,
  },
};

export const PinDefault: Story = {
  render: () => (
    <CommentPin count={3} ariaLabel="3 комментария" onClick={noop} />
  ),
};

export const PinWorking: Story = {
  render: () => (
    <CommentPin
      tile={
        <Tile size="xs" tone="wait">
          А
        </Tile>
      }
      count={1}
      status="working"
      ariaLabel="Аналитик литературы работает над комментарием"
      onClick={noop}
    />
  ),
};

export const PinUnread: Story = {
  render: () => (
    <CommentPin
      tile={
        <Tile size="xs" tone="wait">
          А
        </Tile>
      }
      count={2}
      status="unread"
      ariaLabel="Новый ответ Аналитика литературы"
      onClick={noop}
    />
  ),
};
