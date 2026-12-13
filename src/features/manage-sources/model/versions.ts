import type { Source } from "@/entities/source";

export type DiffSegmentKind = "same" | "add" | "del";

export interface VersionDiffSegment {
  text: string;
  kind: DiffSegmentKind;
}

export interface SourceVersionEntry {
  number: number;
  label: string;
  at: string;
  originKind: "file" | "user" | "chat" | "link" | "restore";
  origin: string;
  plus: string;
  minus: string;
  paragraphs: readonly (readonly VersionDiffSegment[])[];
}

const S1_PARAGRAPHS = [
  "Большие языковые модели хорошо справляются с генерацией текста, но склонны к фактическим ошибкам, когда отвечают «по памяти». Подход retrieval-augmented generation дополняет модель поиском по внешним источникам: перед ответом система извлекает релевантные фрагменты и передаёт их модели вместе с вопросом.",
  "В обзоре рассмотрено 112 работ 2020–2024 годов. Мы выделяем три поколения систем: наивный RAG с одним шагом поиска, продвинутый RAG с переформулировкой запроса и переранжированием, и модульный RAG, где поиск, память и генерация собираются из независимых блоков.",
  "Сравнение на открытых наборах вопросов показывает, что даже простой ретривер снижает долю выдуманных фактов на 30–45 % по сравнению с ответами без поиска. Основные потери качества приходятся на этап извлечения: если нужный фрагмент не попал в top-k, модель редко восстанавливает его сама.",
  "Отдельно разобраны метрики: Recall@k и MRR для поиска, доля утверждений с подтверждающей цитатой для генерации и экспертная оценка полезности.",
] as const;

const S1_ADDED_CLAUSE = " по сравнению с ответами без поиска";
const S1_P2_CUT = S1_PARAGRAPHS[2].indexOf(S1_ADDED_CLAUSE);
const S1_P1_TAIL = S1_PARAGRAPHS[1].slice(S1_PARAGRAPHS[1].indexOf(" годов."));

const S1_VERSIONS: readonly SourceVersionEntry[] = [
  {
    number: 1,
    label: "v1",
    at: "12 окт., 18:40",
    originKind: "file",
    origin: "Загружен файл · PDF, 34 стр.",
    plus: "",
    minus: "",
    paragraphs: [
      [{ text: S1_PARAGRAPHS[0], kind: "same" }],
      [
        {
          text: S1_PARAGRAPHS[1]
            .replace("112", "98")
            .replace("2020–2024", "2020–2023"),
          kind: "same",
        },
      ],
      [{ text: S1_PARAGRAPHS[2].replace(S1_ADDED_CLAUSE, ""), kind: "same" }],
      [
        {
          text: "Предварительные результаты опубликованы в препринте 2023 года и здесь не повторяются.",
          kind: "same",
        },
      ],
    ],
  },
  {
    number: 2,
    label: "v2",
    at: "20 окт., 10:05",
    originKind: "user",
    origin: "Ручная правка",
    plus: "+2",
    minus: "−4",
    paragraphs: [
      [{ text: S1_PARAGRAPHS[0], kind: "same" }],
      [
        { text: "В обзоре рассмотрено ", kind: "same" },
        { text: "98", kind: "del" },
        { text: "112", kind: "add" },
        { text: " работ 2020–", kind: "same" },
        { text: "2023", kind: "del" },
        { text: "2024", kind: "add" },
        { text: S1_P1_TAIL, kind: "same" },
      ],
      [{ text: S1_PARAGRAPHS[2].replace(S1_ADDED_CLAUSE, ""), kind: "same" }],
      [
        {
          text: "Предварительные результаты опубликованы в препринте 2023 года и здесь не повторяются.",
          kind: "del",
        },
      ],
    ],
  },
  {
    number: 3,
    label: "v3",
    at: "28 окт., 14:20",
    originKind: "chat",
    origin: "Правка из чата «Обзор для главы 1»",
    plus: "+4",
    minus: "−1",
    paragraphs: [
      [{ text: S1_PARAGRAPHS[0], kind: "same" }],
      [{ text: S1_PARAGRAPHS[1], kind: "same" }],
      [
        { text: S1_PARAGRAPHS[2].slice(0, S1_P2_CUT), kind: "same" },
        { text: S1_ADDED_CLAUSE, kind: "add" },
        {
          text: S1_PARAGRAPHS[2].slice(S1_P2_CUT + S1_ADDED_CLAUSE.length),
          kind: "same",
        },
      ],
      [{ text: S1_PARAGRAPHS[3], kind: "add" }],
    ],
  },
];

/** Извлекает чистый текст абзацев версии (без удалённых фрагментов). */
export function extractVersionPlainParagraphs(
  version: SourceVersionEntry
): string[] {
  return version.paragraphs
    .map((segments) =>
      segments
        .filter((segment) => segment.kind !== "del")
        .map((segment) => segment.text)
        .join("")
    )
    .filter((text) => text.length > 0);
}

/** Строит абзацный diff между двумя списками абзацев. */
export function buildParagraphDiff(
  prev: readonly string[],
  next: readonly string[]
): readonly (readonly VersionDiffSegment[])[] {
  const result: VersionDiffSegment[][] = next.map((text) => [
    { text, kind: prev.includes(text) ? "same" : "add" },
  ]);
  for (const text of prev) {
    if (!next.includes(text)) {
      result.push([{ text, kind: "del" }]);
    }
  }
  return result;
}

/** Возвращает историю версий источника в хронологическом порядке (от v1 к текущей). */
export function getSourceVersions(source: Source): SourceVersionEntry[] {
  if (source.id === "s1") {
    return [...S1_VERSIONS];
  }

  const body =
    source.sections.length > 0
      ? source.sections.map((section) => section.body)
      : source.previewText
        ? [source.previewText]
        : [];
  const total = Math.max(1, source.version);
  const older = body.length > 1 ? body.slice(0, -1) : body;

  const firstOriginByKind: Record<
    Source["kind"],
    [SourceVersionEntry["originKind"], string]
  > = {
    file: ["file", "Загружен файл"],
    link: ["link", "Ссылка добавлена"],
    chat: ["chat", "Сохранено из чата"],
    "folder-document": ["file", "Сохранено из документа папки"],
  };

  const list: SourceVersionEntry[] = [];
  for (let i = 1; i <= total; i += 1) {
    const isFirst = i === 1;
    const isLast = i === total;
    const [originKind, origin] = isFirst
      ? firstOriginByKind[source.kind]
      : source.kind === "link"
        ? (["link", "Страница изменилась · автопроверка"] as const)
        : (["user", "Ручная правка"] as const);

    const paragraphs: readonly (readonly VersionDiffSegment[])[] =
      isLast && !isFirst
        ? buildParagraphDiff(older, body)
        : (isFirst && isLast ? body : older).map((text) => [
            { text, kind: "same" as const },
          ]);

    const mins = (i * 7) % 60;
    list.push({
      number: i,
      label: `v${i}`,
      at: `${5 + i * 4} окт., ${9 + i}:${mins < 10 ? "0" : ""}${mins}`,
      originKind,
      origin,
      plus: isFirst ? "" : `+${2 + i}`,
      minus: isFirst ? "" : `−${i % 3}`,
      paragraphs,
    });
  }
  return list;
}
