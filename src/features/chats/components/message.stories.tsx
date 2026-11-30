import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { ConfirmationDecisions } from "@/features/chats/components/confirmation-card";
import { FollowUps } from "@/features/chats/components/follow-ups";
import { GenerationInfo } from "@/features/chats/components/generation-info";
import { UserMessageBubble } from "@/features/chats/components/user-message";

const meta = {
  title: "components/Message",
  component: UserMessageBubble,
} satisfies Meta<typeof UserMessageBubble>;

export default meta;

type Story = StoryObj<typeof meta>;

const noop = () => {};

const BASE_USER_MSG = {
  id: "u1",
  role: "user" as const,
  text: "Сравни метрики качества в первой и второй главах.",
};

export const User: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[528px] flex-col">
      <UserMessageBubble message={BASE_USER_MSG} />
    </div>
  ),
};

export const Writing: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col gap-3.5">
      <header className="flex items-center gap-2 text-ui-row text-subtle">
        <EntityAvatar
          size="xs"
          initial="А"
          color="var(--amber)"
          tint="var(--amber-tint)"
          className="rounded-sm text-ui-xs"
        />
        <span className="font-semibold text-ink">Аналитик литературы</span>
        <span>·</span>
        <span>Sonnet 5.5</span>
      </header>
      <p className="text-ui text-ink">
        Сверяю определения в первой и второй главах…
      </p>
    </div>
  ),
};

export const QuestionResult: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[266px] flex-col">
      <UserMessageBubble
        message={{
          id: "u2",
          role: "user",
          text: "",
          asks: [
            {
              prompt: "Период публикаций",
              text: "Последние 3 года",
              skipped: false,
            },
            {
              prompt: "Источники",
              text: "Источники папки, Интернет",
              skipped: false,
            },
          ],
        }}
      />
    </div>
  ),
};

export const PermissionResult: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col gap-3.5">
      <ConfirmationDecisions
        decisions={[
          {
            confirmationId: "c1",
            kind: "allow",
            line: "Поиск в интернете разрешён",
          },
          {
            confirmationId: "c2",
            kind: "reject",
            line: "Удаление старых черновиков отклонено",
          },
        ]}
        closing="Продолжаю поиск по открытым обзорам 2023–2026 годов."
      />
    </div>
  ),
};

export const Next: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[560px]">
      <FollowUps
        questions={[
          "Добавить сравнение с гибридным поиском BM25 + dense?",
          "Оформить ссылки по ГОСТ 7.0.5?",
        ]}
        onAsk={noop}
      />
    </div>
  ),
};

export const Saving: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[560px] items-center gap-2 text-ui-row text-muted">
      <Icon name="loader-circle" size="md" className="text-accent" />
      <span>Сохраняю источник в папку…</span>
    </div>
  ),
};

export const Saved: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[560px] items-center gap-2 text-ui-row text-muted">
      <Icon name="check" size="md" className="text-success" />
      <span>Источник сохранён в папку</span>
    </div>
  ),
};

export const ErrorState: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[560px] items-center gap-2 text-ui-row text-danger">
      <Icon name="circle-alert" size="md" />
      <span>Не удалось сохранить источник</span>
    </div>
  ),
};

export const Ready: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col gap-3.5">
      <header className="flex items-center gap-2 text-ui-row text-subtle">
        <EntityAvatar
          size="xs"
          initial="А"
          color="var(--amber)"
          tint="var(--amber-tint)"
          className="rounded-sm text-ui-xs"
        />
        <span className="font-semibold text-ink">Аналитик литературы</span>
      </header>
      <p className="text-ui text-ink">
        В первой главе используется полнота поиска (Recall@5 = 0,84), во второй
        добавлена точность цитирования по источникам.
      </p>
    </div>
  ),
};

export const StepIcons: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[439px] items-center gap-3 text-ui-meta text-muted">
      <span className="inline-flex items-center gap-1">
        <Icon name="search" size="sm" />
        Поиск
      </span>
      <span className="inline-flex items-center gap-1">
        <Icon name="sources" size="sm" />
        Чтение
      </span>
      <span className="inline-flex items-center gap-1">
        <Icon name="pencil" size="sm" />
        Правка
      </span>
    </div>
  ),
};

export const StepsOpen: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col gap-2 text-ui-meta text-subtle">
      <div className="flex items-center gap-1.5 font-medium text-ink">
        <Icon name="chevron-down" size="sm" />
        <span>4 шага · 12 с</span>
      </div>
      <div className="flex flex-col gap-1 border-l border-line pl-3">
        <span>Поиск по источникам папки</span>
        <span>Сверка определений в главе 1</span>
      </div>
    </div>
  ),
};

export const Generation: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[720px]">
      <GenerationInfo
        message={{
          id: "a1",
          role: "assistant",
          status: "done",
          model: "sonnet-5.5",
          modelChoice: "auto",
          completedAt: "2026-11-30T14:32:14Z",
          blocks: [],
          steps: [],
          hits: [],
          followUps: [],
          generation: {
            iterations: 3,
            input: [],
            output: [],
            tools: [],
            toolErrors: 0,
            phases: [],
            costRub: 1.2,
            cacheSavingsRub: 0.4,
          },
        }}
        onClose={noop}
      />
    </div>
  ),
};

export const PanelUser: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[var(--chat-panel-w)] flex-col">
      <UserMessageBubble message={BASE_USER_MSG} compact />
    </div>
  ),
};

export const PanelAssistant: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[var(--chat-panel-w)] flex-col gap-2.5">
      <header className="flex items-center gap-2 text-[14px] leading-[1.4]">
        <EntityAvatar
          size="xs"
          initial="Р"
          color="var(--accent)"
          tint="var(--accent-tint)"
          className="rounded-sm text-[10.5px]"
        />
        <span className="font-semibold text-ink">Редактор папки</span>
        <span className="text-[12px] text-faint">Sonnet 5.5</span>
      </header>
      <p className="text-[14px] leading-[1.5] text-ink-body">
        В первой главе используется полнота поиска (Recall@5 = 0,84).
      </p>
    </div>
  ),
};

export const HandoffResult: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col gap-2">
      <div className="flex items-center gap-2 text-ui-row text-muted">
        <Icon name="route" size="md" className="text-accent" />
        <span>Передано агенту «Методолог»</span>
      </div>
      <p className="text-ui text-ink">
        Проверьте структуру первой главы и список критериев оценки.
      </p>
    </div>
  ),
};

export const Mentions: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] flex-col">
      <UserMessageBubble
        message={{
          id: "u3",
          role: "user",
          text: "@Методолог проверь выводы по #Обзор методов машинного обучения.pdf",
        }}
      />
    </div>
  ),
};
