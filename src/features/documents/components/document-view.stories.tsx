import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  DocumentFigurePlaceholder,
  DocumentMarkdownSurface,
  DocumentVisualSurface,
} from "@/features/documents/components/document-view";

const meta = {
  title: "components/Document",
  component: DocumentVisualSurface,
  decorators: [
    (Story) => (
      <div className="w-[1112px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DocumentVisualSurface>;

export default meta;

type Story = StoryObj<typeof meta>;

const MARKDOWN_SAMPLE = `# Глава 1. Обзор литературы

## 1.1 Генерация с извлечением (RAG)

Большие языковые модели хорошо справляются с генерацией текста, но склонны к **фактическим ошибкам**, когда отвечают *«по памяти»* [1]. Подход <u>retrieval-augmented generation</u> ~~заменяет~~ дополняет модель поиском: перед ответом \`retrieve\` достаёт фрагменты и передаёт их вместе с [вопросом](#q) [2].

В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст. Исследования последних лет показывают, что RAG заметно снижает долю выдуманных фактов по сравнению с ответами без поиска [3].

## 1.2 Применение в высшем образовании

Выделяют три основных сценария использования:

- ассистент по учебному курсу, отвечающий по материалам дисциплины;
- помощь в написании курсовых и выпускных работ [4];
- проверка оформления по стандартам вуза и ГОСТ.

Таблица 1 — Сценарии и требования к источникам

| Сценарий | Источники | Как проверить |
|---|---|---|
| Ассистент по курсу | материалы дисциплины | цитата из лекции |
| Курсовые и ВКР | обзоры, статьи | ссылка на страницу |
| Проверка оформления | ГОСТ, методичка | пункт стандарта |

При этом остаются открытыми вопросы качества источников и академической честности

> Студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст.

---

\`\`\`
retrieve(query, k=5)
\`\`\`

Полноту на верхних позициях, $|Rel \\cap Top_{k}| / |Rel|$, считают так:

$$
\\mathrm{Recall@}k = \\frac{|Rel \\cap Top_{k}|}{|Rel|}
$$

![Схема извлечения фрагментов](scheme.png)

[1]: source://Обзор методов машинного обучения.pdf#p12
[2]: source://Систематический обзор RAG-систем.pdf#p3`;

const CITE_CLASS =
  "mx-0.5 inline-flex h-5 items-center justify-center gap-0.5 rounded-sm border-0 bg-cite-tint px-1.5 align-[1px] font-mono text-[10.5px] leading-none font-medium text-cite before:content-['['] after:content-[']']";

export const Visual: Story = {
  args: { children: null },
  render: () => (
    <DocumentVisualSurface>
      <h1 className="relative mb-4 text-[26px] leading-[1.25] font-semibold tracking-[-0.01em]">
        <span className="absolute top-[7px] right-full mr-2 h-5 rounded-xs px-1 text-[12px] leading-[20px] font-semibold text-faint">
          H1
        </span>
        Глава 1. Обзор литературы
      </h1>
      <h2 className="relative mt-6 mb-2 text-[18px] leading-[1.35] font-semibold">
        <span className="absolute top-[3px] right-full mr-2 h-5 rounded-xs px-1 text-[12px] leading-[20px] font-semibold text-faint">
          H2
        </span>
        1.1 Генерация с извлечением (RAG)
      </h2>
      <p className="mb-4">
        Большие языковые модели хорошо справляются с генерацией текста, но
        склонны к <strong>фактическим ошибкам</strong>, когда отвечают{" "}
        <em>«по памяти»</em>{" "}
        <button type="button" className={CITE_CLASS}>
          1
        </button>
        . Подход <u>retrieval-augmented generation</u> <s>заменяет</s> дополняет
        модель поиском: перед ответом{" "}
        <code className="rounded-xs bg-fill px-1 font-mono text-[15px] leading-[1.6] font-medium">
          retrieve
        </code>{" "}
        достаёт фрагменты и передаёт их вместе с{" "}
        <a href="#q" className="text-accent-ink no-underline">
          вопросом
        </a>{" "}
        <button type="button" className={CITE_CLASS}>
          2
        </button>
        .
      </p>
      <p className="mb-4">
        В образовательном контексте это особенно важно, потому что студентам
        нужны проверяемые ответы со ссылками на конкретные источники, а не
        просто правдоподобный текст. Исследования последних лет показывают, что
        RAG заметно снижает долю выдуманных фактов по сравнению с ответами без
        поиска{" "}
        <button type="button" className={CITE_CLASS}>
          3
        </button>
        .
      </p>
      <h2 className="relative mt-6 mb-2 text-[18px] leading-[1.35] font-semibold">
        <span className="absolute top-[3px] right-full mr-2 h-5 rounded-xs px-1 text-[12px] leading-[20px] font-semibold text-faint">
          H2
        </span>
        1.2 Применение в высшем образовании
      </h2>
      <p className="mb-4">Выделяют три основных сценария использования:</p>
      <ul className="mb-4 list-disc pl-5">
        <li>ассистент по учебному курсу, отвечающий по материалам дисциплины;</li>
        <li>
          помощь в написании курсовых и выпускных работ{" "}
          <button type="button" className={CITE_CLASS}>
            4
          </button>
          ;
        </li>
        <li>проверка оформления по стандартам вуза и ГОСТ.</li>
      </ul>
      <p className="mb-1 text-[14px] font-medium">
        Таблица 1 — Сценарии и требования к источникам
      </p>
      <div className="mb-4 w-full text-[16px] leading-[1.6]" role="table">
        <div className="grid w-full grid-cols-3" role="row">
          <div
            className="min-h-[34px] min-w-0 border-t border-r border-b border-l border-line-strong bg-table-head px-2.5 py-[7px] text-left font-semibold"
            role="columnheader"
          >
            Сценарий
          </div>
          <div
            className="min-h-[34px] min-w-0 border-t border-r border-b border-line-strong bg-table-head px-2.5 py-[7px] text-left font-semibold"
            role="columnheader"
          >
            Источники
          </div>
          <div
            className="min-h-[34px] min-w-0 border-t border-r border-b border-line-strong bg-table-head px-2.5 py-[7px] text-left font-semibold"
            role="columnheader"
          >
            Как проверить
          </div>
        </div>
        {[
          ["Ассистент по курсу", "материалы дисциплины", "цитата из лекции"],
          ["Курсовые и ВКР", "обзоры, статьи", "ссылка на страницу"],
          ["Проверка оформления", "ГОСТ, методичка", "пункт стандарта"],
        ].map((row) => (
          <div key={row[0]} className="grid w-full grid-cols-3" role="row">
            <div
              className="min-h-[34px] min-w-0 border-r border-b border-l border-line-strong px-2.5 py-[7px] text-left"
              role="cell"
            >
              {row[0]}
            </div>
            <div
              className="min-h-[34px] min-w-0 border-r border-b border-line-strong px-2.5 py-[7px] text-left"
              role="cell"
            >
              {row[1]}
            </div>
            <div
              className="min-h-[34px] min-w-0 border-r border-b border-line-strong px-2.5 py-[7px] text-left"
              role="cell"
            >
              {row[2]}
            </div>
          </div>
        ))}
      </div>
      <p className="mb-4">
        При этом остаются открытыми вопросы качества источников и академической
        честности.
      </p>
      <blockquote className="mb-4 border-l-2 border-line-strong py-1 pl-4">
        Студентам нужны проверяемые ответы со ссылками на конкретные источники,
        а не просто правдоподобный текст.
      </blockquote>
      <hr className="my-4 border-0 border-t border-line" />
      <pre className="mb-4 rounded-[10px] border border-line bg-surface px-3.5 py-3 font-mono text-[15px] leading-[1.6] font-normal whitespace-pre-wrap text-ink">
        retrieve(query, k=5)
      </pre>
      <p className="mb-4">
        Полноту на верхних позициях,{" "}
        <span className="font-[STIX_Two_Text,Georgia,serif] text-[16px] leading-[1.6]">
          |<span className="italic">Rel</span> ∩{" "}
          <span className="italic">Top</span>
          <sub className="static bottom-auto align-sub text-[0.72em] leading-[0]">k</sub>| / |
          <span className="italic">Rel</span>|
        </span>
        , считают так:
      </p>
      <div
        className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-x-4 py-3 text-[16px] leading-[1.6] text-ink"
        role="math"
        aria-label="Формула 1. Recall at k равно модуль пересечения Rel и Top k, делённый на модуль Rel"
      >
        <span className="col-start-2 inline-flex items-center gap-2">
          <span className="font-[STIX_Two_Text,Georgia,serif]">
            Recall@<span className="italic">k</span>
          </span>
          <span className="font-[STIX_Two_Text,Georgia,serif]">=</span>
          <span className="inline-flex flex-col items-center text-center text-[16px] leading-none">
            <span className="border-b border-current px-[0.45em] pb-[0.18em]">
              |
              <span className="font-[STIX_Two_Text,Georgia,serif] leading-[1.6] italic">
                Rel
              </span>{" "}
              ∩{" "}
              <span className="font-[STIX_Two_Text,Georgia,serif] leading-[1.6] italic">
                Top
              </span>
              <sub className="static bottom-auto align-sub text-[0.72em] leading-[0]">k</sub>|
            </span>
            <span className="px-[0.45em] pt-[0.18em]">
              |
              <span className="font-[STIX_Two_Text,Georgia,serif] leading-[1.6] italic">
                Rel
              </span>
              |
            </span>
          </span>
        </span>
        <span className="col-start-3 inline-flex items-center justify-center gap-1 justify-self-end tabular-nums">
          <span>(</span>
          <span className="inline-flex w-[1ch] items-center justify-center">
            1
          </span>
          <span>)</span>
        </span>
      </div>
      <DocumentFigurePlaceholder caption="Схема извлечения фрагментов" />
    </DocumentVisualSurface>
  ),
};

export const Markdown: Story = {
  args: { children: null },
  render: () => <DocumentMarkdownSurface source={MARKDOWN_SAMPLE} />,
};
