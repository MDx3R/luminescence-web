import { formatGrouped, formatTokens } from "@/entities/account/lib/format";
import { getNow } from "@/shared/lib/clock";
import { formatCount } from "@/shared/lib/plural";

export type ProfilePeriod = "days" | "months";

/** Агенты, за которыми закреплён цвет в легенде, линиях и списке (Profile.dc.html@97e716f). */
const SERIES = [
  { name: "Универсальный", color: "var(--chart-1)", weight: 0.42 },
  { name: "Курсовая работа", color: "var(--chart-4)", weight: 0.27 },
  { name: "Научный редактор", color: "var(--chart-5)", weight: 0.17 },
  { name: "Репетитор английского", color: "var(--chart-6)", weight: 0.09 },
  { name: "Другие", color: "var(--line-check)", weight: 0.05 },
] as const;

const MONTHS_GENITIVE = [
  "янв.",
  "февр.",
  "марта",
  "апр.",
  "мая",
  "июня",
  "июля",
  "авг.",
  "сент.",
  "окт.",
  "нояб.",
  "дек.",
];

const MONTHS_SHORT = [
  "янв",
  "фев",
  "мар",
  "апр",
  "май",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

const ACTIVITY_DAYS = ["Пн", "", "Ср", "", "Пт", "", ""] as const;

const DAY_MS = 86_400_000;

type Bucket = {
  total: number;
  axis: string;
  date: string;
  parts: number[];
};

function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) throw new Error(`Нет элемента ${index}`);
  return item;
}

function randomizer(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/**
 * Разбирает календарную дату (год, месяц, день) из ISO-времени часов приложения,
 * чтобы расчёты не зависели от локального часового пояса при SSR и в браузере.
 */
function parseCalendarAnchor(nowIso: string): {
  year: number;
  month: number;
  day: number;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(nowIso);
  if (match) {
    return {
      year: Number(match[1]),
      month: Number(match[2]) - 1,
      day: Number(match[3]),
    };
  }
  const parsed = new Date(Date.parse(nowIso));
  return {
    year: parsed.getUTCFullYear(),
    month: parsed.getUTCMonth(),
    day: parsed.getUTCDate(),
  };
}

function utcDateOf(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

function buildBuckets(period: ProfilePeriod, nowIso: string): Bucket[] {
  const random = randomizer(period === "days" ? 5 : 17);
  const anchor = parseCalendarAnchor(nowIso);
  const draft: { total: number; axis: string; date: string }[] = [];

  if (period === "days") {
    const endUtc = utcDateOf(anchor.year, anchor.month, anchor.day);
    for (let index = 29; index >= 0; index -= 1) {
      const day = new Date(endUtc.getTime() - index * DAY_MS);
      const weekday = (day.getUTCDay() + 6) % 7;
      const weekend = weekday > 4;
      const total = Math.round(
        (weekend ? 12_000 : 38_000) +
          random() * (weekend ? 18_000 : 70_000) +
          (29 - index) * 900
      );
      draft.push({
        total,
        axis:
          index % 7 === 2
            ? `${day.getUTCDate()} ${MONTHS_SHORT[day.getUTCMonth()] ?? ""}`
            : "",
        date: `${day.getUTCDate()} ${MONTHS_GENITIVE[day.getUTCMonth()] ?? ""}`,
      });
    }
  } else {
    const intensity = [
      0.35, 0.7, 0.9, 0.65, 0.4, 0.3, 0.1, 0.15, 0.85, 1, 0.95, 0.35,
    ];
    for (let index = 11; index >= 0; index -= 1) {
      const rawMonth = anchor.month - index;
      const month = ((rawMonth % 12) + 12) % 12;
      const year = rawMonth < 0 ? anchor.year - 1 : anchor.year;
      const total = Math.round(
        (0.25 + (intensity[month] ?? 0) * 1.9 + random() * 0.3) * 1_000_000
      );
      const label = MONTHS_SHORT[month] ?? "";
      draft.push({
        total,
        axis: label,
        date: `${label} ${year}`,
      });
    }
  }

  return draft.map((bucket) => {
    const weights = SERIES.map(
      (series) => series.weight * (0.6 + random() * 0.8)
    );
    const sum = weights.reduce((total, weight) => total + weight, 0);
    return {
      ...bucket,
      parts: weights.map((weight) => Math.round((bucket.total * weight) / sum)),
    };
  });
}

function smooth(values: number[]): number[] {
  return values.map((value, index) => {
    const previous = values[Math.max(0, index - 1)] ?? value;
    const next = values[Math.min(values.length - 1, index + 1)] ?? value;
    return (previous + value * 2 + next) / 4;
  });
}

function sparkline(values: number[]): { line: string; area: string } {
  const smoothed = smooth(values);
  const max = Math.max(...smoothed);
  const min = Math.min(...smoothed);
  const span = max - min || 1;
  const points = smoothed.map((value, index) => [
    (index / Math.max(smoothed.length - 1, 1)) * 160.5,
    22 - ((value - min) / span) * 19,
  ]);
  const line = `M${points
    .map((point) => {
      const [x, y] = point;
      return `${(x ?? 0).toFixed(1)} ${(y ?? 0).toFixed(1)}`;
    })
    .join(" L")}`;
  return { line, area: `${line} L160.5 24 L0 24 Z` };
}

function niceMax(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const fraction = value / power;
  const step =
    [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((item) => fraction <= item) ??
    10;
  return step * power;
}

function rollingAverage(values: number[]): number[] {
  return values.map((_, index) => {
    const window = values.slice(Math.max(0, index - 3), index + 4);
    return window.reduce((total, value) => total + value, 0) / window.length;
  });
}

/** Ломаная линия токенов из Profile.dc.html@97e716f (viewBox 0 0 458 140). */
function polyline(values: number[], ymax: number): string {
  const count = values.length;
  const segments = values.map((value, index) => {
    const x = ((index + 0.5) / count) * 458;
    const y = 140 - (value / ymax) * 140;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${segments.join(" L")}`;
}

function tickLabel(ymax: number, fraction: number): string {
  if (fraction === 0) return "0";
  const value = ymax * fraction;
  if (value >= 1_000_000) {
    return `${String(Number((value / 1_000_000).toFixed(2))).replace(".", ",")} млн`;
  }
  return `${Math.round(value / 1000)} тыс.`;
}

const AUTO_SPLIT = [
  { name: "Sonnet", share: 0.62, color: "var(--chart-1)" },
  { name: "Haiku", share: 0.22, color: "var(--chart-3)" },
  { name: "Opus", share: 0.06, color: "var(--chart-deep)" },
  { name: "другие", share: 0.1, color: "var(--line-check)" },
] as const;

const MANUAL_MODELS = [
  { name: "Auto", share: 0.66, auto: true },
  { name: "Claude Opus 5.5 · вручную", share: 0.23, auto: false },
  { name: "Claude Haiku 5.5 · вручную", share: 0.11, auto: false },
] as const;

export type SparkKpi = {
  label: string;
  value: string;
  delta: string;
  tip: string;
  line: string;
  area: string;
};

export type AgentShare = {
  name: string;
  color: string;
  value: string;
  percent: number;
};

export type ModelSplit = {
  name: string;
  color: string;
  flex: number;
  tip: string;
};

export type ModelShare = {
  name: string;
  auto: boolean;
  value: string;
  percent: number;
  split: ModelSplit[];
  caption: string;
};

export type RunPart = {
  name: string;
  value: string;
  color: string;
  width: string;
  kind: "ok" | "error" | "stopped";
};

export type ProfileStatistics = {
  kpis: SparkKpi[];
  totalLabel: string;
  series: { name: string; color: string }[];
  paths: { color: string; width: number; d: string }[];
  ticks: { offset: number; yPercent: string; label: string; axis: boolean }[];
  columns: { axis: string; tip: string }[];
  agents: AgentShare[];
  models: ModelShare[];
  runsLabel: string;
  runParts: RunPart[];
  runFacts: { label: string; value: string }[];
};

export type ProfileStatisticsBundle = Record<ProfilePeriod, ProfileStatistics>;

/** Строит статистику профиля за 30 дней или 12 месяцев относительно часов приложения. */
export function buildProfileStatistics(
  period: ProfilePeriod,
  nowIso: string = getNow()
): ProfileStatistics {
  const buckets = buildBuckets(period, nowIso);
  const totals = buckets.map((bucket) => bucket.total);
  const tokenTotal = totals.reduce((sum, value) => sum + value, 0);
  const lines = totals.map((value, index) =>
    Math.round((value / 46) * (0.8 + ((index * 37) % 10) / 25))
  );
  const messages = totals.map((value, index) =>
    Math.round((value / 1400) * (0.85 + ((index * 53) % 10) / 30))
  );
  const runs = totals.map((value, index) =>
    Math.max(0, Math.round((value / 26_000) * (((index * 29) % 10) / 6)))
  );
  const sum = (values: number[]) =>
    values.reduce((total, value) => total + value, 0);
  const periodLabel = period === "days" ? "за 30 дней" : "за 12 месяцев";
  const deltaSuffix =
    period === "days" ? "к прошлым 30 дням" : "к прошлому году";
  const agentTotals = SERIES.map((_, index) =>
    sum(buckets.map((bucket) => bucket.parts[index] ?? 0))
  );
  const busiest = Math.max(...agentTotals);
  const seriesValues = SERIES.map((_, index) => {
    const column = buckets.map((bucket) => bucket.parts[index] ?? 0);
    return period === "days" ? rollingAverage(column) : column;
  });
  const ymax = niceMax(Math.max(...seriesValues.flat()));
  const runTotal = sum(runs);
  const completed = Math.round(runTotal * 0.84);
  const failed = Math.round(runTotal * 0.07);
  const stopped = runTotal - completed - failed;
  const runWidth = (count: number) =>
    runTotal === 0 ? "0%" : `${((count / runTotal) * 100).toFixed(1)}%`;

  const autoShare = MANUAL_MODELS[0]?.share ?? 1;
  const kpiRows = [
    {
      label: "Токены",
      value: formatTokens(tokenTotal),
      delta: "+18%",
      series: totals,
    },
    {
      label: "Сгенерировано строк",
      value: formatGrouped(sum(lines)),
      delta: "+9%",
      series: lines,
    },
    {
      label: "Сообщения",
      value: formatGrouped(sum(messages)),
      delta: "+4%",
      series: messages,
    },
    {
      label: "Запуски агентов",
      value: formatGrouped(sum(runs)),
      delta: "+31%",
      series: runs,
    },
  ];

  return {
    kpis: kpiRows.map(({ label, value, delta, series }) => ({
      label,
      value,
      delta,
      tip: `${delta} ${deltaSuffix}`,
      ...sparkline(series),
    })),
    totalLabel: `${formatTokens(tokenTotal)} ${periodLabel}`,
    series: SERIES.map((series) => ({
      name: series.name,
      color: series.color,
    })),
    paths: seriesValues.map((values, index) => ({
      color: at(SERIES, index).color,
      width: index === SERIES.length - 1 ? 1.75 : 2,
      d: polyline(values, ymax),
    })),
    ticks: [0, 0.5, 1].map((fraction) => ({
      offset: Math.round(fraction * 140),
      yPercent: `${Math.round(fraction * 100)}%`,
      label: tickLabel(ymax, fraction),
      axis: fraction === 0,
    })),
    columns: buckets.map((bucket) => {
      const lead = bucket.parts.indexOf(Math.max(...bucket.parts));
      return {
        axis: bucket.axis,
        tip: `${bucket.date} · ${formatTokens(bucket.total)} · больше всего ${SERIES[lead]?.name ?? ""}`,
      };
    }),
    agents: SERIES.map((series, index) => ({
      name: series.name,
      color: series.color,
      value: formatTokens(agentTotals[index] ?? 0),
      percent: Math.round(((agentTotals[index] ?? 0) / busiest) * 100),
    })),
    models: MANUAL_MODELS.map((model) => {
      const amount = Math.round(tokenTotal * model.share);
      return {
        name: model.name,
        auto: model.auto,
        value: formatTokens(amount),
        percent: Math.round((model.share / autoShare) * 100),
        split: AUTO_SPLIT.map((part) => ({
          name: part.name,
          color: part.color,
          flex: Math.round(part.share * 100),
          tip: `${part.name[0] ?? ""}${part.name.slice(1)} · ${Math.round(part.share * 100)}% · ${formatTokens(Math.round(amount * part.share))}`.replace(
            /^./,
            (letter) => letter.toUpperCase()
          ),
        })),
        caption: AUTO_SPLIT.map(
          (part) => `${part.name} ${Math.round(part.share * 100)}%`
        ).join(" · "),
      };
    }),
    runsLabel: `${formatCount(runTotal, ["запуск", "запуска", "запусков"])} ${periodLabel}`,
    runParts: [
      {
        name: "Завершено",
        value: String(completed),
        color: "var(--chart-7)",
        width: runWidth(completed),
        kind: "ok",
      },
      {
        name: "С ошибкой",
        value: String(failed),
        color: "var(--chart-8)",
        width: runWidth(failed),
        kind: "error",
      },
      {
        name: "Остановлено",
        value: String(stopped),
        color: "var(--line-check)",
        width: runWidth(stopped),
        kind: "stopped",
      },
    ],
    runFacts: [
      {
        label: "Среднее время",
        value: period === "days" ? "4 мин 20 с" : "5 мин 05 с",
      },
      {
        label: "Токенов на запуск",
        value: formatTokens(
          runTotal === 0 ? 0 : Math.round(tokenTotal / runTotal)
        ),
      },
      {
        label: "Запусков в день",
        value: (runTotal / (period === "days" ? 30 : 365))
          .toFixed(1)
          .replace(".", ","),
      },
    ],
  };
}

export type ActivityHeatmapCell = { level: 0 | 1 | 2 | 3 | 4; tip: string };

export type ProfileActivity = {
  summary: string;
  days: readonly string[];
  months: string[];
  cells: ActivityHeatmapCell[];
};

function activityLevel(count: number): ActivityHeatmapCell["level"] {
  if (count === 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}

/** Теплокарта активности за 52 недели для полноширинного компонента Activity. */
export function buildProfileActivity(
  nowIso: string = getNow()
): ProfileActivity {
  const weeks = 52;
  const anchor = parseCalendarAnchor(nowIso);
  const endUtc = utcDateOf(anchor.year, anchor.month, anchor.day);
  const endWeekday = (endUtc.getUTCDay() + 6) % 7;
  const startUtc = new Date(
    endUtc.getTime() - ((weeks - 1) * 7 + endWeekday) * DAY_MS
  );
  const random = randomizer(11);
  const intensity = [
    0.25, 0.7, 0.9, 0.6, 0.35, 0.3, 0.08, 0.12, 0.8, 1, 0.9, 0.3,
  ];
  const cells: {
    count: number;
    date: string;
    month: number;
    monthStart: boolean;
  }[] = [];
  let weekFactor = 1;

  for (
    let time = startUtc.getTime();
    time <= endUtc.getTime();
    time += DAY_MS
  ) {
    const day = new Date(time);
    const weekday = (day.getUTCDay() + 6) % 7;
    const month = day.getUTCMonth();
    if (weekday === 0) weekFactor = 0.4 + random() * 1.1;
    const probability =
      (intensity[month] ?? 0) * weekFactor * (weekday > 4 ? 0.35 : 1);
    const count =
      random() < probability * 0.85
        ? Math.round(1 + random() * random() * 16 * probability)
        : 0;
    cells.push({
      count,
      date: `${day.getUTCDate()} ${MONTHS_GENITIVE[month] ?? ""}`,
      month,
      monthStart: day.getUTCDate() <= 7 && weekday === 0,
    });
  }

  const total = cells.reduce((sum, cell) => sum + cell.count, 0);
  return {
    summary: `${formatCount(total, ["действие", "действия", "действий"])} за год`,
    days: ACTIVITY_DAYS,
    months: Array.from({ length: weeks }, (_, week) => {
      const cell = cells[week * 7];
      return cell?.monthStart ? (MONTHS_SHORT[cell.month] ?? "") : "";
    }),
    cells: cells.map((cell) => ({
      level: activityLevel(cell.count),
      tip: cell.count
        ? `${cell.date} · ${formatCount(cell.count, ["действие", "действия", "действий"])}`
        : `${cell.date} · нет активности`,
    })),
  };
}
