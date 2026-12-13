import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  Document,
  DocumentChangeAdded,
  DocumentCitationBadge,
  DocumentCodeBlock,
  DocumentEquation,
  DocumentFigure,
  DocumentHeading,
  DocumentInlineCode,
  DocumentInlineMath,
  DocumentMathFraction,
  DocumentMathItalic,
  DocumentMathRoman,
  DocumentNoteHighlight,
  DocumentStaticTable,
  DocumentTable,
} from "./document";

const meta = {
  title: "components/Document",
  component: Document,
  decorators: [
    (Story) => (
      <div className="w-[calc(var(--catalog-w)-var(--space-2))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Document>;

export default meta;
type Story = StoryObj<typeof meta>;

const MARKDOWN_SAMPLE = [
  "# Глава 1. Обзор литературы",
  "",
  "## 1.1 Генерация с извлечением (RAG)",
  "",
  "Большие языковые модели хорошо справляются с генерацией текста, но склонны к **фактическим ошибкам**, когда отвечают *«по памяти»* [1]. Подход <u>retrieval-augmented generation</u> ~~заменяет~~ дополняет модель поиском: перед ответом `retrieve` достаёт фрагменты и передаёт их вместе с [вопросом](#q) [2].",
  "",
  "В образовательном контексте это особенно важно, потому что студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст. Исследования последних лет показывают, что RAG заметно снижает долю выдуманных фактов по сравнению с ответами без поиска [3].",
  "",
  "## 1.2 Применение в высшем образовании",
  "",
  "Выделяют три основных сценария использования:",
  "",
  "- ассистент по учебному курсу, отвечающий по материалам дисциплины;",
  "- помощь в написании курсовых и выпускных работ [4];",
  "- проверка оформления по стандартам вуза и ГОСТ.",
  "",
  "Таблица 1 — Сценарии и требования к источникам",
  "",
  "| Сценарий | Источники | Как проверить |",
  "|---|---|---|",
  "| Ассистент по курсу | материалы дисциплины | цитата из лекции |",
  "| Курсовые и ВКР | обзоры, статьи | ссылка на страницу |",
  "| Проверка оформления | ГОСТ, методичка | пункт стандарта |",
  "",
  "При этом остаются открытыми вопросы качества источников и академической честности",
  "",
  "> Студентам нужны проверяемые ответы со ссылками на конкретные источники, а не просто правдоподобный текст.",
  "",
  "---",
  "",
  "```",
  "retrieve(query, k=5)",
  "```",
  "",
  "Полноту на верхних позициях, $|Rel \\cap Top_{k}| / |Rel|$, считают так:",
  "",
  "$$",
  "\\mathrm{Recall@}k = \\frac{|Rel \\cap Top_{k}|}{|Rel|}",
  "$$",
  "",
  "![Схема извлечения фрагментов](scheme.png)",
  "",
  "[1]: source://Обзор методов машинного обучения.pdf#p12",
  "[2]: source://Систематический обзор RAG-систем.pdf#p3",
].join("\n");

export const Visual: Story = {
  args: {
    children: (
      <>
        <DocumentHeading level={1}>Глава 1. Обзор литературы</DocumentHeading>
        <DocumentHeading level={2}>
          1.1 Генерация с извлечением (RAG)
        </DocumentHeading>
        <p>
          Большие языковые модели хорошо справляются с генерацией текста, но
          склонны к <strong>фактическим ошибкам</strong>, когда отвечают{" "}
          <em>«по памяти»</em> <DocumentCitationBadge index={1} />. Подход{" "}
          <u>retrieval-augmented generation</u> <s>заменяет</s> дополняет модель
          поиском: перед ответом{" "}
          <DocumentInlineCode>retrieve</DocumentInlineCode> достаёт фрагменты и
          передаёт их вместе с <a href="#q">вопросом</a>{" "}
          <DocumentCitationBadge index={2} />.
        </p>
        <p>
          В образовательном контексте это особенно важно, потому что студентам
          нужны проверяемые ответы со ссылками на конкретные источники, а не
          просто правдоподобный текст. Исследования последних лет показывают,
          что RAG заметно снижает долю выдуманных фактов по сравнению с ответами
          без поиска <DocumentCitationBadge index={3} />.
        </p>
        <DocumentHeading level={2}>
          1.2 Применение в высшем образовании
        </DocumentHeading>
        <p>Выделяют три основных сценария использования:</p>
        <ul>
          <li>
            ассистент по учебному курсу, отвечающий по материалам дисциплины;
          </li>
          <li>
            помощь в написании курсовых и выпускных работ{" "}
            <DocumentCitationBadge index={4} />;
          </li>
          <li>проверка оформления по стандартам вуза и ГОСТ.</li>
        </ul>
        <DocumentStaticTable
          caption="Таблица 1 — Сценарии и требования к источникам"
          headers={["Сценарий", "Источники", "Как проверить"]}
          rows={[
            ["Ассистент по курсу", "материалы дисциплины", "цитата из лекции"],
            ["Курсовые и ВКР", "обзоры, статьи", "ссылка на страницу"],
            ["Проверка оформления", "ГОСТ, методичка", "пункт стандарта"],
          ]}
        />
        <p>
          При этом остаются открытыми вопросы качества источников и
          академической честности.
        </p>
        <blockquote>
          Студентам нужны проверяемые ответы со ссылками на конкретные
          источники, а не просто правдоподобный текст.
        </blockquote>
        <hr />
        <DocumentCodeBlock>retrieve(query, k=5)</DocumentCodeBlock>
        <p>
          Полноту на верхних позициях,{" "}
          <DocumentInlineMath>
            <DocumentMathRoman>|</DocumentMathRoman>
            <DocumentMathItalic>Rel</DocumentMathItalic>
            <DocumentMathRoman> ∩ </DocumentMathRoman>
            <DocumentMathItalic>Top</DocumentMathItalic>
            <DocumentMathItalic as="sub">k</DocumentMathItalic>
            <DocumentMathRoman>| / |</DocumentMathRoman>
            <DocumentMathItalic>Rel</DocumentMathItalic>
            <DocumentMathRoman>|</DocumentMathRoman>
          </DocumentInlineMath>
          , считают так:
        </p>
        <DocumentEquation
          ariaLabel="Формула 1. Recall at k равно модуль пересечения Rel и Top k, делённый на модуль Rel"
          number="(1)"
        >
          <DocumentMathRoman>
            Recall@<DocumentMathItalic>k</DocumentMathItalic>
          </DocumentMathRoman>
          <DocumentMathRoman>=</DocumentMathRoman>
          <DocumentMathFraction
            numerator={
              <>
                <DocumentMathRoman>|</DocumentMathRoman>
                <DocumentMathItalic>Rel</DocumentMathItalic>
                <DocumentMathRoman> ∩ </DocumentMathRoman>
                <DocumentMathItalic>Top</DocumentMathItalic>
                <DocumentMathItalic as="sub">k</DocumentMathItalic>
                <DocumentMathRoman>|</DocumentMathRoman>
              </>
            }
            denominator={
              <>
                <DocumentMathRoman>|</DocumentMathRoman>
                <DocumentMathItalic>Rel</DocumentMathItalic>
                <DocumentMathRoman>|</DocumentMathRoman>
              </>
            }
          />
        </DocumentEquation>
        <DocumentFigure caption="Схема извлечения фрагментов" />
      </>
    ),
  },
};

export const Table: Story = {
  args: {
    children: (
      <DocumentTable
        caption="Таблица 1 — Сценарии и требования к источникам"
        columns={[
          { label: "Сценарий" },
          { label: "Источники" },
          { label: "Как проверить" },
        ]}
        rows={[
          {
            cells: [
              "Ассистент по курсу",
              "материалы дисциплины",
              "цитата из лекции",
            ],
          },
          {
            cells: [
              "Курсовые и ВКР",
              "обзоры, статьи",
              {
                active: true,
                hasHandle: true,
                content: (
                  <>
                    ссылка{" "}
                    <DocumentChangeAdded>и номер страницы</DocumentChangeAdded>
                  </>
                ),
              },
            ],
          },
          {
            cells: [
              "Проверка оформления",
              "ГОСТ, методичка",
              "пункт стандарта",
            ],
          },
        ]}
      />
    ),
  },
};

export const Highlights: Story = {
  args: {
    children: (
      <>
        <p>
          В образовательном контексте это особенно важно, потому что{" "}
          <DocumentNoteHighlight>
            студентам нужны проверяемые ответы со ссылками на конкретные
            источники
          </DocumentNoteHighlight>
          , а не просто правдоподобный текст.
        </p>
        <p>
          Отдельно разбираются сценарии{" "}
          <DocumentNoteHighlight active>
            помощи в написании курсовых и выпускных работ
          </DocumentNoteHighlight>{" "}
          по стандартам вуза и ГОСТ.
        </p>
      </>
    ),
  },
};

export const Markdown: Story = {
  args: {
    mode: "markdown",
    source: MARKDOWN_SAMPLE,
  },
};
