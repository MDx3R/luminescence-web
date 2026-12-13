import type { Meta, StoryObj } from "@storybook/react-vite";

import { Citation } from "@/entities/chat/ui/citation/citation";
import { Chip } from "@/shared/ui/chip";
import { Icon } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import { Tile } from "@/shared/ui/tile";

import {
  Message,
  MessageCaret,
  MessageCode,
  MessageGenerationInfo,
  MessageHandoff,
  MessageStepDot,
} from "./message";

const noop = () => {};

const meta = {
  title: "components/Message",
  component: Message,
} satisfies Meta<typeof Message>;

export default meta;
type Story = StoryObj<typeof meta>;

const columnDecorator: Story["decorators"] = [
  (Story) => (
    <div className="w-[var(--column-w)] max-w-full">
      <Story />
    </div>
  ),
];

export const User: Story = {
  args: {
    role: "user",
    children: "Как оформить в списке литературы препринт с arXiv по ГОСТ?",
  },
};

export const UserMentions: Story = {
  args: {
    role: "user",
    children: (
      <>
        <Chip variant="mention" className="inline-flex">
          @Аналитик
        </Chip>{" "}
        сверь выводы в{" "}
        <Chip variant="tag" className="inline-flex">
          #Глава 1. Обзор литературы
        </Chip>{" "}
        с таблицей из{" "}
        <Chip variant="tag" className="inline-flex">
          #experiments.csv
        </Chip>
        .
      </>
    ),
  },
};

export const UserAnswers: Story = {
  args: {
    role: "user",
    "aria-label": "Ваши ответы",
    answers: [
      {
        q: "За какой период брать публикации?",
        a: "Последние 3 года",
        onEdit: noop,
      },
      {
        q: "Где искать публикации?",
        a: "Пропущено · решит агент",
        skip: true,
      },
    ],
  },
};

export const Writing: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    head: {
      tile: (
        <Tile size="sm" tone="folder">
          У
        </Tile>
      ),
      name: "Универсальный",
      meta: "Sonnet 5.5",
    },
    trace: {
      working: true,
      label: "Пишу ответ…",
      meta: "4 шага",
      dots: (
        <>
          <MessageStepDot tone="think" />
          <MessageStepDot tone="web" />
          <MessageStepDot tone="answer" />
        </>
      ),
      onToggle: noop,
    },
    children: (
      <p>
        Тогда ссылайтесь на опубликованную версию: статья Lewis et al. вышла в
        трудах NeurIPS 2020 <Citation mode="badge" index={1} />
        <MessageCaret />
      </p>
    ),
  },
};

export const Ready: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    head: {
      tile: (
        <Tile size="sm" tone="folder">
          У
        </Tile>
      ),
      name: "Универсальный",
      meta: "Sonnet 5.5 · 14:02",
    },
    trace: {
      label: "Рассуждения и действия",
      meta: "7 шагов · 14,0 с",
      dots: (
        <>
          <MessageStepDot tone="think" />
          <MessageStepDot tone="book" />
          <MessageStepDot tone="web" />
          <MessageStepDot tone="answer" />
        </>
      ),
      onToggle: noop,
    },
    children: (
      <>
        <p>
          Методичка ссылается на ГОСТ Р 7.0.100-2018{" "}
          <Citation mode="badge" index={2} />. Препринт оформляют как
          электронный ресурс: в конце «Текст : электронный», перед этим URL и
          дата обращения <Citation mode="badge" index={1} />.
        </p>
        <MessageCode>
          Lewis, P. Retrieval-Augmented Generation for Knowledge-Intensive NLP
          Tasks : preprint. — arXiv:2005.11401. — Текст : электронный.
        </MessageCode>
      </>
    ),
    sources: [
      {
        tile: <Citation mode="badge" as="span" index={1} />,
        name: "ГОСТ Р 7.0.100-2018",
        where: "п. 5.6",
        onClick: noop,
      },
      {
        tile: <Citation mode="badge" as="span" index={2} />,
        name: "Методичка кафедры.pdf",
        where: "с. 14",
        onClick: noop,
      },
      {
        name: "+ ещё 3",
        onClick: noop,
      },
    ],
    actions: (
      <>
        <IconButton size="sm" label="Копировать" tooltip={false} onClick={noop}>
          <Icon name="copy" size="sm" />
        </IconButton>
        <IconButton
          size="sm"
          label="Ответить заново"
          tooltip={false}
          onClick={noop}
        >
          <Icon name="rotate-cw" size="sm" />
        </IconButton>
        <IconButton
          size="sm"
          label="Сведения о генерации"
          tooltip={false}
          onClick={noop}
        >
          <Icon name="info" size="sm" />
        </IconButton>
      </>
    ),
  },
};

export const StepsOpen: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    trace: {
      open: true,
      label: "Рассуждения и действия",
      meta: "3 шага · 8,4 с",
      onToggle: noop,
      steps: [
        {
          tone: "route",
          label: "Выбор модели · Sonnet 5.5",
          sub: "Нужны поиск по источникам и оформление по стандарту",
          dur: "0,3 с",
          onToggle: noop,
        },
        {
          tone: "book",
          label: "Поиск по источникам",
          sub: "«электронный ресурс» → 3 фрагмента",
          dur: "1,2 с",
          onToggle: noop,
        },
        {
          tone: "answer",
          label: "Ответ",
          sub: "1 240 токенов текста · 5 ссылок",
          dur: "6,9 с",
          onToggle: noop,
        },
      ],
    },
  },
};

export const Handoff: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    head: {
      tile: (
        <Tile size="sm" tone="accent">
          Р
        </Tile>
      ),
      name: "Редактор папки",
      meta: "Sonnet 5.5",
    },
    handoff: (
      <MessageHandoff
        rows={[
          {
            tile: (
              <Tile size="sm" tone="wait">
                Н
              </Tile>
            ),
            name: "Позвал: Нормоконтролёр",
            task: "Проверить библиографические ссылки по ГОСТ Р 7.0.5",
            status: "done",
          },
          {
            tile: (
              <Tile size="sm" tone="info">
                А
              </Tile>
            ),
            name: "Позвал: Аналитик таблиц",
            task: "Сверить числа в таблице 1 с исходным CSV",
            status: "busy",
          },
        ]}
      />
    ),
    generationInfo: (
      <Message
        role="assistant"
        delegated
        head={{
          tile: (
            <Tile size="sm" tone="wait">
              Н
            </Tile>
          ),
          name: "Нормоконтролёр",
          meta: "позвал Редактор папки",
        }}
      >
        <p>
          Найдено 2 несоответствия в списке литературы; исправления
          подготовлены.
        </p>
      </Message>
    ),
  },
};

export const ErrorState: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    head: {
      tile: (
        <Tile size="sm" tone="folder">
          У
        </Tile>
      ),
      name: "Универсальный",
      meta: "Sonnet 5.5",
    },
    error: {
      text: "Не удалось сохранить источник в папку",
      onRetry: noop,
    },
  },
};

export const Compact: Story = {
  args: {
    role: "assistant",
    compact: true,
    head: {
      tile: (
        <Tile size="sm" tone="wait">
          Н
        </Tile>
      ),
      name: "Нормоконтролёр",
      meta: "позвал Редактор",
    },
    children: (
      <p>
        Проверил оформление: ссылку на arXiv нужно дополнить датой обращения{" "}
        <Citation mode="badge" index={1} />.
      </p>
    ),
    actions: (
      <IconButton size="sm" label="Копировать" tooltip={false} onClick={noop}>
        <Icon name="copy" size="sm" />
      </IconButton>
    ),
  },
};

export const PermissionResult: Story = {
  args: {
    role: "assistant",
    head: {
      tile: (
        <Tile size="sm" tone="wait">
          А
        </Tile>
      ),
      name: "Аналитик литературы",
      meta: "Sonnet 5.5",
    },
    decisionLines: [{ text: "Поиск в интернете · разрешено один раз" }],
  },
};

export const Saving: Story = {
  args: {
    role: "assistant",
    followUpsAriaLabel: "Сохранение в работе",
    followUps: [{ status: "work", label: "В работе" }],
  },
};

export const Saved: Story = {
  args: {
    role: "assistant",
    followUpsAriaLabel: "Источник сохранён",
    followUps: [
      {
        status: "done",
        label: "Сохранено в источники · Теория",
        onClick: noop,
      },
    ],
  },
};

export const GenerationInfo: Story = {
  decorators: columnDecorator,
  args: {
    role: "assistant",
    children: (
      <p>
        Препринт оформляют как электронный ресурс{" "}
        <Citation mode="badge" index={1} />.
      </p>
    ),
    actions: (
      <>
        <IconButton size="sm" label="Копировать" tooltip={false} onClick={noop}>
          <Icon name="copy" size="sm" />
        </IconButton>
        <IconButton size="sm" label="Повторить" tooltip={false} onClick={noop}>
          <Icon name="rotate-cw" size="sm" />
        </IconButton>
        <IconButton
          size="sm"
          label="Сведения о генерации"
          tooltip={false}
          active
          onClick={noop}
        >
          <Icon name="info" size="sm" />
        </IconButton>
      </>
    ),
    generationInfo: (
      <MessageGenerationInfo
        headline="Auto → Claude Sonnet 5.5 · 2 итерации модели"
        onClose={noop}
        kpis={[
          {
            label: "Токены",
            value: "20,1 тыс.",
            sub: "18,4 тыс. вход · 1,7 тыс. выход",
          },
          { label: "Инструменты", value: "3 вызова", sub: "0 ошибок" },
          { label: "Источники", value: "5 из 6", sub: "процитировано" },
          { label: "Стоимость", value: "2,1 ₽", sub: "0,3 ₽ экономии" },
        ]}
        sides={[
          {
            label: "Вход",
            total: "18 400 токенов",
            ariaLabel:
              "Результаты инструментов 10 640, Фрагменты источников 3 900, Системный промпт 2 150, Описание инструментов 1 450, Служебная разметка шагов 200, Ваше сообщение 60",
            rows: [
              {
                width: "57.8%",
                color: "var(--info)",
                label: "Результаты инструментов",
                value: "10 640",
              },
              {
                width: "21.2%",
                color: "var(--accent)",
                label: "Фрагменты источников",
                value: "3 900",
              },
              {
                width: "11.7%",
                color: "var(--muted)",
                label: "Системный промпт",
                value: "2 150",
              },
              {
                width: "7.9%",
                color: "var(--faint)",
                label: "Описание инструментов",
                value: "1 450",
              },
              {
                width: "1.1%",
                color: "var(--line-control)",
                label: "Служебная разметка шагов",
                value: "200",
              },
              {
                width: "0.6%",
                color: "var(--wait)",
                label: "Ваше сообщение",
                value: "60",
              },
            ],
          },
          {
            label: "Выход",
            total: "1 740 токенов",
            ariaLabel:
              "Текст ответа 1 240, Рассуждения 410, Аргументы вызовов 90",
            rows: [
              {
                width: "71.3%",
                color: "var(--success)",
                label: "Текст ответа",
                value: "1 240",
              },
              {
                width: "23.6%",
                color: "var(--accent)",
                label: "Рассуждения",
                value: "410",
              },
              {
                width: "5.2%",
                color: "var(--info)",
                label: "Аргументы вызовов",
                value: "90",
              },
            ],
          },
        ]}
      />
    ),
  },
};
