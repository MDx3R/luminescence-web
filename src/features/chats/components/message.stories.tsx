import type { Meta, StoryObj } from "@storybook/react-vite";

import { Icon } from "@/components/icon";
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
  text: "Как оформить в списке литературы препринт с arXiv по ГОСТ?",
};

const CITE_PILL =
  "inline-flex h-5 items-center justify-center gap-[var(--space-0-5)] rounded-[var(--radius-sm)] border-0 bg-cite-tint px-[var(--space-1-5)] align-[1px] font-mono text-[10.5px] leading-none font-medium text-cite before:content-['['] after:content-[']']";

const CITE_BTN = `mx-[var(--space-0-5)] ${CITE_PILL}`;

function StepDot({
  tone,
  icon,
  large = false,
}: {
  tone: "route" | "think" | "book" | "web" | "page" | "answer" | "live";
  icon:
    | "route"
    | "lightbulb"
    | "sources"
    | "globe"
    | "document"
    | "align-left"
    | "loader-circle";
  large?: boolean;
}) {
  const toneClass =
    tone === "route"
      ? "bg-fill text-muted"
      : tone === "think"
        ? "bg-accent-tint text-accent-ink"
        : tone === "book"
          ? "bg-cite-tint text-cite"
          : tone === "web" || tone === "page"
            ? "bg-info-tint text-info"
            : tone === "answer"
              ? "bg-success-tint text-success"
              : "bg-accent-tint text-accent";
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-pill ${
        large ? "size-[var(--space-6)]" : "size-[22px]"
      } ${toneClass}`}
    >
      <Icon name={icon} size={large ? "md" : "sm"} />
    </span>
  );
}

export const User: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[528px] justify-end">
      <UserMessageBubble message={BASE_USER_MSG}>
        {BASE_USER_MSG.text}
      </UserMessageBubble>
    </div>
  ),
};

export const Writing: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-hover text-[10.5px] font-semibold text-ink"
        >
          У
        </span>
        <b className="font-semibold text-ink">Универсальный</b>
        <span>Sonnet 5.5</span>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-line bg-surface shadow-hairline">
        <div className="flex min-h-[var(--palette-row-h)] w-full flex-wrap items-center gap-[var(--space-2)] rounded-[var(--radius-lg)] px-[var(--space-3)] text-left text-[16px] text-ink">
          <span className="inline-flex text-subtle">
            <Icon name="chevron-right" size="sm" />
          </span>
          <Icon name="loader-circle" size="sm" className="text-accent" />
          <span>Пишу ответ…</span>
          <span className="text-faint tabular-nums">4 шага</span>
          <span className="flex-1 basis-[var(--space-4)]" />
          <span aria-hidden className="inline-flex items-center gap-[var(--space-1)]">
            <StepDot tone="think" icon="lightbulb" />
            <StepDot tone="web" icon="globe" />
            <StepDot tone="answer" icon="align-left" />
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-[var(--space-3)] text-[16px] leading-[1.5]">
        <p className="m-0">
          Тогда ссылайтесь на опубликованную версию: статья Lewis et al. вышла в
          трудах NeurIPS 2020{" "}
          <button type="button" className={CITE_BTN}>
            1
          </button>
          <span
            aria-hidden
            className="ml-[var(--space-0-5)] inline-block h-[1em] w-[var(--space-1-5)] bg-ink align-[-2px]"
          />
        </p>
      </div>
    </div>
  ),
};

export const QuestionResult: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[266px] justify-end">
      <UserMessageBubble
        activeAskIndex={0}
        onEditAsk={noop}
        message={{
          id: "u2",
          role: "user",
          text: "",
          asks: [
            {
              prompt: "За какой период брать публикации?",
              text: "Последние 3 года",
              skipped: false,
            },
            {
              prompt: "Где искать публикации?",
              text: "",
              skipped: true,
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
    <div className="flex w-[720px] min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-wait-tint text-[10.5px] font-semibold text-wait-ink"
        >
          А
        </span>
        <b className="font-semibold text-ink">Аналитик литературы</b>
        <span>Sonnet 5.5</span>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-muted">
        <Icon name="check" size="md" className="text-success" />
        <span>Поиск в интернете · разрешено один раз</span>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-muted">
        <Icon name="close" size="md" className="text-subtle" />
        <span>Удаление черновиков · отклонено</span>
      </div>
      <div className="flex flex-wrap items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-muted">
        <Icon name="check" size="md" className="text-success" />
        <span>Удаление черновиков · разрешено</span>
        <button
          type="button"
          className="cursor-pointer border-0 bg-transparent p-0 text-accent-ink"
        >
          Вернуть
        </button>
      </div>
    </div>
  ),
};

export const Next: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[560px]">
      <FollowUps
        hoverIndex={0}
        questions={[
          "Оформить весь список литературы по ГОСТ",
          "Проверить список на ошибки оформления",
        ]}
        savableAs="препринт-arxiv-по-гост.md"
        onAsk={noop}
      />
    </div>
  ),
};

export const Saving: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[560px]">
      <FollowUps
        questions={[]}
        savableAs="препринт-arxiv-по-гост.md"
        initialSaveState="saving"
        onAsk={noop}
      />
    </div>
  ),
};

export const Saved: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[560px]">
      <FollowUps
        questions={[]}
        savableAs="препринт-arxiv-по-гост.md"
        initialSaveState="saved"
        onAsk={noop}
      />
    </div>
  ),
};

export const ErrorState: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[560px]">
      <FollowUps
        questions={[]}
        savableAs="препринт-arxiv-по-гост.md"
        initialSaveState="error"
        onAsk={noop}
      />
    </div>
  ),
};

export const Ready: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-hover text-[10.5px] font-semibold text-ink"
        >
          У
        </span>
        <b className="font-semibold text-ink">Универсальный</b>
        <span>Sonnet 5.5</span>
        <span className="text-faint">· 14:02</span>
      </div>
      <div className="rounded-[var(--radius-lg)] border border-line bg-surface shadow-hairline">
        <button
          type="button"
          aria-expanded="false"
          className="flex min-h-[var(--palette-row-h)] w-full cursor-pointer flex-wrap items-center gap-[var(--space-2)] rounded-[var(--radius-lg)] border-0 bg-transparent px-[var(--space-3)] text-left text-[16px] text-ink"
        >
          <span className="inline-flex text-subtle">
            <Icon name="chevron-right" size="sm" />
          </span>
          <span className="font-medium">Рассуждения и действия</span>
          <span className="text-faint tabular-nums">7 шагов · 14,0 с</span>
          <span className="flex-1 basis-[var(--space-4)]" />
          <span aria-hidden className="inline-flex items-center gap-[var(--space-1)]">
            <StepDot tone="think" icon="lightbulb" />
            <StepDot tone="book" icon="sources" />
            <StepDot tone="web" icon="globe" />
            <StepDot tone="page" icon="document" />
            <StepDot tone="answer" icon="align-left" />
          </span>
        </button>
      </div>
      <div className="flex flex-col gap-[var(--space-3)] text-[16px] leading-[1.5]">
        <p className="m-0">
          Методичка ссылается на ГОСТ Р 7.0.100-2018{" "}
          <button type="button" className={CITE_BTN}>
            2
          </button>
          . Препринт оформляют как электронный ресурс: в конце «Текст :
          электронный», перед этим URL и дата обращения{" "}
          <button type="button" className={CITE_BTN}>
            1
          </button>
          .
        </p>
        <pre className="m-0 rounded-[10px] border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)] font-mono text-[15px] leading-[1.6] font-normal whitespace-pre-wrap text-ink">
          {"Lewis, P. Retrieval-Augmented Generation\nfor Knowledge-Intensive NLP Tasks : preprint.\n— arXiv:2005.11401. — Текст : электронный."}
        </pre>
      </div>
      <div className="flex min-w-0 flex-wrap gap-[var(--space-1-5)]">
        <span className="inline-flex h-7 max-w-full items-center gap-[var(--space-1-5)] rounded-pill border border-line bg-surface px-[var(--space-2)] text-[12px] leading-[1.35] text-ink">
          <button type="button" className={CITE_PILL}>
            1
          </button>
          <span className="truncate">ГОСТ Р 7.0.100-2018</span>
          <span className="whitespace-nowrap text-faint">п. 5.6</span>
        </span>
        <span className="inline-flex h-7 max-w-full items-center gap-[var(--space-1-5)] rounded-pill border border-line bg-surface px-[var(--space-2)] text-[12px] leading-[1.35] text-ink">
          <button type="button" className={CITE_PILL}>
            2
          </button>
          <span className="truncate">Методичка кафедры.pdf</span>
          <span className="whitespace-nowrap text-faint">с. 14</span>
        </span>
        <button
          type="button"
          className="inline-flex h-7 cursor-pointer items-center gap-[var(--space-1-5)] rounded-pill border border-line bg-surface px-[var(--space-2)] text-[12px] leading-[1.35] text-muted"
        >
          + ещё 3
        </button>
      </div>
      <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
        <button
          type="button"
          aria-label="Копировать"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="copy" size="md" />
        </button>
        <button
          type="button"
          aria-label="Ответить заново"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="rotate-cw" size="md" />
        </button>
        <button
          type="button"
          aria-label="Сведения о генерации"
          aria-expanded="false"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="info" size="md" />
        </button>
      </div>
    </div>
  ),
};

export const StepIcons: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div
      role="list"
      aria-label="Иконки шагов"
      className="flex w-fit flex-wrap gap-x-[var(--space-6)] gap-y-[var(--space-5)]"
    >
      {(
        [
          ["route", "route", "Маршрут"],
          ["think", "lightbulb", "Мысль"],
          ["book", "sources", "Источник"],
          ["web", "globe", "Веб"],
          ["page", "document", "Страница"],
          ["answer", "align-left", "Ответ"],
          ["live", "loader-circle", "Идёт"],
        ] as const
      ).map(([tone, icon, label]) => (
        <div
          key={label}
          role="listitem"
          className="flex flex-col items-center gap-[var(--space-2)] text-center text-[12px] leading-[1.35] text-subtle"
        >
          <StepDot tone={tone} icon={icon} large />
          <span>{label}</span>
        </div>
      ))}
    </div>
  ),
};

const TRACE_STEPS = [
  {
    tone: "route" as const,
    icon: "route" as const,
    label: "Выбор модели · Sonnet 5.5",
    sub: "Нужны поиск по источникам и оформление по стандарту",
    dur: "0,3 с",
  },
  {
    tone: "think" as const,
    icon: "lightbulb" as const,
    label: "Рассуждение",
    sub: "Найти правило ГОСТ и сверить его с методичкой",
    dur: "1,1 с",
  },
  {
    tone: "route" as const,
    icon: "route" as const,
    label: "Оркестратор позвал · Методолог",
    sub: "Хватит ли 50 вопросов, чтобы сравнить две системы?",
    dur: "0,4 с",
  },
  {
    tone: "book" as const,
    icon: "sources" as const,
    label: "Поиск по источникам",
    sub: "«электронный ресурс» → 3 фрагмента",
    dur: "1,2 с",
  },
  {
    tone: "web" as const,
    icon: "globe" as const,
    label: "Поиск в интернете",
    sub: "«ГОСТ Р 7.0.100-2018» → 6 результатов",
    dur: "2,1 с",
  },
  {
    tone: "page" as const,
    icon: "document" as const,
    label: "Чтение страницы",
    sub: "docs.cntd.ru · п. 5.6, 9 КБ",
    dur: "1,4 с",
  },
  {
    tone: "answer" as const,
    icon: "align-left" as const,
    label: "Ответ",
    sub: "1 240 токенов текста · 5 ссылок",
    dur: "7,1 с",
  },
];

export const StepsOpen: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="w-[720px] rounded-[var(--radius-lg)] border border-line bg-surface shadow-hairline">
      <button
        type="button"
        aria-expanded="true"
        className="flex min-h-[var(--palette-row-h)] w-full cursor-pointer flex-wrap items-center gap-[var(--space-2)] rounded-[var(--radius-lg)] border-0 bg-transparent px-[var(--space-3)] text-left text-[16px] text-ink"
      >
        <span className="inline-flex rotate-90 text-subtle">
          <Icon name="chevron-right" size="sm" />
        </span>
        <span className="font-medium">Рассуждения и действия</span>
        <span className="text-faint tabular-nums">7 шагов · 14,0 с</span>
      </button>
      <ol className="m-0 flex list-none flex-col gap-[var(--space-0-5)] border-t border-fill px-[var(--space-2)] pt-[var(--space-1)] pb-[var(--space-3)]">
        {TRACE_STEPS.map((step, index) => (
          <li key={step.label} className="relative">
            {index < TRACE_STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute top-[var(--space-8)] -bottom-[var(--space-1)] left-[var(--space-5)] w-px bg-line"
              />
            )}
            <div className="flex w-full items-start gap-[var(--space-3)] rounded-[var(--radius-md)] px-[var(--space-2)] py-[var(--space-1-5)] text-left text-ink">
              <StepDot tone={step.tone} icon={step.icon} large />
              <span className="flex min-w-0 flex-1 flex-col gap-[1px] pt-[var(--space-0-5)]">
                <span className="text-[16px] leading-[1.4] font-medium">
                  {step.label}
                </span>
                <span className="text-[14px] leading-[1.4] text-subtle">
                  {step.sub}
                </span>
              </span>
              <span className="shrink-0 pt-[var(--space-1)] text-[12px] leading-[1.35] text-faint tabular-nums">
                {step.dur}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </div>
  ),
};

export const Generation: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex flex-col gap-[var(--space-3)] text-[16px] leading-[1.5]">
        <p className="m-0">
          Препринт оформляют как электронный ресурс{" "}
          <button type="button" className={CITE_BTN}>
            1
          </button>
          .
        </p>
      </div>
      <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
        <button
          type="button"
          aria-label="Копировать"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="copy" size="md" />
        </button>
        <button
          type="button"
          aria-label="Ответить заново"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="rotate-cw" size="md" />
        </button>
        <button
          type="button"
          aria-label="Сведения о генерации"
          aria-expanded="true"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-selected p-0 text-ink"
        >
          <Icon name="info" size="md" />
        </button>
      </div>
      <GenerationInfo
        headlineOverride="Auto → Claude Sonnet 5.5 · 2 итерации"
        kpisOverride={[
          {
            label: "Токены",
            value: "20,1 тыс.",
            note: "18,4 тыс. вход · 1,7 тыс. выход",
          },
          { label: "Инструменты", value: "3 вызова", note: "0 ошибок" },
          { label: "Источники", value: "5 из 6", note: "процитировано" },
          { label: "Стоимость", value: "2,1 ₽", note: "0,3 ₽ экономии" },
        ]}
        durationOverrideMs={14000}
        toolCallsSuffix=" раз"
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
            iterations: 2,
            input: [
              { kind: "tool-results", tokens: 10640, note: "веб и страница ГОСТ" },
              { kind: "source-fragments", tokens: 3900, note: "3 фрагмента" },
              { kind: "system-prompt", tokens: 2150, note: "из кэша" },
              { kind: "tool-specs", tokens: 1450, note: "из кэша" },
              { kind: "step-markup", tokens: 200 },
              { kind: "user-message", tokens: 60 },
            ],
            output: [
              { kind: "answer-text", tokens: 1240 },
              { kind: "reasoning", tokens: 410, note: "2 шага" },
              { kind: "tool-arguments", tokens: 90, note: "3 вызова" },
            ],
            tools: [
              {
                name: "search_sources",
                calls: 1,
                durationMs: 1200,
                result: "3 фрагмента",
              },
              {
                name: "web_search",
                calls: 1,
                durationMs: 2100,
                result: "6 результатов",
              },
              {
                name: "fetch_page",
                calls: 1,
                durationMs: 1400,
                result: "9 КБ",
              },
            ],
            toolErrors: 0,
            phases: [
              { label: "Выбор модели", durationMs: 300 },
              { label: "Рассуждения", durationMs: 1900 },
              { label: "Инструменты", durationMs: 4700 },
              { label: "Генерация ответа", durationMs: 7100 },
            ],
            costRub: 2.1,
            cacheSavingsRub: 0.3,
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
    <div className="flex w-[var(--chat-panel-w)] max-w-full justify-end">
      <UserMessageBubble
        compact
        message={{
          id: "pu",
          role: "user",
          text: "",
          quote: {
            path: "Глава 1. Обзор литературы.md",
            text: "RAG дополняет модель поиском по внешним источникам.",
          },
        }}
      >
        <span>
          <span className="inline-flex h-6 items-center rounded-pill bg-info-tint px-[var(--space-2)] align-baseline text-[14px] leading-[1.4] font-medium text-info">
            @Нормоконтролёр
          </span>{" "}
          проверь ссылки по ГОСТ в этом абзаце.
        </span>
      </UserMessageBubble>
    </div>
  ),
};

export const PanelAssistant: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[var(--chat-panel-w)] max-w-full min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-amber-tint text-[10.5px] font-semibold text-amber"
        >
          Н
        </span>
        <b className="font-semibold text-ink">Нормоконтролёр</b>
        <span className="text-faint">позвал Редактор</span>
      </div>
      <div className="flex flex-col gap-[var(--space-3)] text-[16px] leading-[1.5]">
        <p className="m-0">
          Проверил оформление: ссылку на arXiv нужно дополнить датой обращения{" "}
          <button type="button" className={CITE_BTN}>
            1
          </button>
          .
        </p>
      </div>
      <div className="-ml-[var(--space-1-5)] flex items-center gap-[var(--space-0-5)]">
        <button
          type="button"
          aria-label="Копировать"
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border-0 bg-transparent p-0 text-muted"
        >
          <Icon name="copy" size="md" />
        </button>
      </div>
    </div>
  ),
};

export const HandoffResult: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] min-w-0 flex-col gap-[var(--space-4)]">
      <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
        <span
          aria-hidden
          className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-accent-tint text-[10.5px] font-semibold text-accent"
        >
          Р
        </span>
        <b className="font-semibold text-ink">Редактор папки</b>
        <span>Sonnet 5.5</span>
      </div>
      <div className="flex flex-col rounded-[var(--radius-lg)] border border-line bg-surface p-[var(--space-1)]">
        <div className="flex items-center gap-[var(--space-2-5)] px-[var(--space-2-5)] py-[var(--space-1-5)]">
          <span
            aria-hidden
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-amber-tint text-[10.5px] font-semibold text-amber"
          >
            Н
          </span>
          <span className="flex min-w-0 flex-1 flex-col leading-[1.4]">
            <span className="text-[14px] font-medium text-ink">
              Позвал: Нормоконтролёр
            </span>
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              Проверить библиографические ссылки по ГОСТ Р 7.0.5
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-[var(--space-1)] text-[12px] leading-[1.35] text-success">
            <Icon name="check" size="sm" />
            ответил
          </span>
        </div>
        <div className="flex items-center gap-[var(--space-2-5)] px-[var(--space-2-5)] py-[var(--space-1-5)]">
          <span
            aria-hidden
            className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-teal-tint text-[10.5px] font-semibold text-teal"
          >
            А
          </span>
          <span className="flex min-w-0 flex-1 flex-col leading-[1.4]">
            <span className="text-[14px] font-medium text-ink">
              Позвал: Аналитик таблиц
            </span>
            <span className="truncate text-[12px] leading-[1.35] text-subtle">
              Сверить числа в таблице 1 с исходным CSV
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-[var(--space-1)] text-[12px] leading-[1.35] text-muted">
            <Icon name="loader-circle" size="sm" className="text-accent" />
            работает
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-[var(--space-4)] border-l-2 border-amber pl-[var(--space-3)]">
        <div className="flex items-center gap-[var(--space-2)] text-[14px] leading-[1.4] text-subtle">
          <span
            aria-hidden
            className="inline-flex size-[var(--space-5)] shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-amber-tint text-[10.5px] font-semibold text-amber"
          >
            Н
          </span>
          <b className="font-semibold text-ink">Нормоконтролёр</b>
          <span className="text-faint">позвал Редактор папки</span>
        </div>
        <div className="flex flex-col gap-[var(--space-3)] text-[16px] leading-[1.5]">
          <p className="m-0">
            Найдено 2 несоответствия в списке литературы; исправления
            подготовлены.
          </p>
        </div>
      </div>
    </div>
  ),
};

export const Mentions: Story = {
  args: { message: BASE_USER_MSG },
  render: () => (
    <div className="flex w-[720px] justify-end">
      <UserMessageBubble message={{ id: "u3", role: "user", text: "" }}>
        <span className="inline-flex h-6 items-center rounded-pill bg-info-tint px-[var(--space-2)] align-baseline text-[14px] leading-[1.4] font-medium text-info">
          @Аналитик
        </span>{" "}
        сверь выводы в{" "}
        <span className="inline-flex h-6 items-center rounded-pill bg-cite-tint px-[var(--space-2)] align-baseline text-[14px] leading-[1.4] font-medium text-cite">
          #Глава 1. Обзор литературы
        </span>{" "}
        с таблицей из{" "}
        <span className="inline-flex h-6 items-center rounded-pill bg-cite-tint px-[var(--space-2)] align-baseline text-[14px] leading-[1.4] font-medium text-cite">
          #experiments.csv
        </span>
        .
      </UserMessageBubble>
    </div>
  ),
};
