"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  AgentGlyph,
  CANONICAL_PERMISSIONS,
  type AgentRecord,
  type LibraryAgentItem,
  type PermissionId,
} from "@/entities/agent";
import { folderTreeQueryOptions } from "@/entities/folder";
import { useAgentMutations } from "@/features/manage-agents/api/mutations";
import { routes } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import { useToastStore } from "@/shared/model/toast";
import { Button } from "@/shared/ui/button";
import {
  Chart,
  ChartBars,
  ChartCard,
  ChartKpis,
  ChartSplit,
  type ChartBarItem,
  type ChartKpiItem,
} from "@/shared/ui/chart";
import { Icon, type IconName } from "@/shared/ui/icon";
import { IconButton } from "@/shared/ui/icon-button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/shared/ui/menu";
import { SegmentedControl } from "@/shared/ui/segmented-control";
import { Tile, type TileTone } from "@/shared/ui/tile";

type DetailTab = "over" | "setup";
type StatsPeriod = "d" | "m";

const DETAIL_TABS: readonly { value: DetailTab; label: string }[] = [
  { value: "over", label: "Обзор" },
  { value: "setup", label: "Инструкция и модель" },
];

const PERIOD_OPTIONS: readonly { value: StatsPeriod; label: string }[] = [
  { value: "d", label: "30 дней" },
  { value: "m", label: "12 месяцев" },
];

const MODEL_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  "sonnet-5.5": "Claude Sonnet 5.5",
  "opus-5.5": "Claude Opus 5.5",
  "haiku-4.5": "Claude Haiku 4.5",
};

const DEPTH_LABELS: Readonly<Record<AgentRecord["model"]["depth"], string>> = {
  flex: "Гибкая",
  low: "Низкая",
  mid: "Средняя",
  high: "Высокая",
};

const HISTORY_LABELS: Readonly<
  Record<AgentRecord["model"]["history"], string>
> = {
  compress: "Сжимать",
  window: "Окно",
};

const PERMISSION_ICONS: Readonly<Record<PermissionId, IconName>> = {
  search: "search",
  web: "globe",
  edit: "pencil",
  create: "file-text",
  del: "trash-2",
  code: "code",
};

const LIB_KNOWLEDGE_HINT: Readonly<Record<string, readonly [string, number]>> =
  {
    l2: ["Курсовая по RAG", 6],
    l6: ["Оформление по ГОСТ", 3],
    l12: ["Оформление по ГОСТ", 2],
  };

const DEFAULT_UPDATE_NOTE =
  "Выводы теперь сверяются с задачами из введения. Добавлены актуальные материалы по RAG и обновлён ГОСТ.";

const HUE_TOKENS: Readonly<Record<string, { hue: string; tint: string }>> = {
  accent: { hue: "var(--accent)", tint: "var(--accent-tint)" },
  teal: { hue: "var(--teal)", tint: "var(--teal-tint)" },
  csv: { hue: "var(--csv)", tint: "var(--csv-tint)" },
  amber: { hue: "var(--amber)", tint: "var(--amber-tint)" },
  danger: { hue: "var(--danger)", tint: "var(--danger-tint)" },
  rose: { hue: "var(--rose)", tint: "var(--rose-tint)" },
  tag: { hue: "var(--tag)", tint: "var(--tag-tint)" },
  slate: { hue: "var(--slate)", tint: "var(--slate-tint)" },
};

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
] as const;

const MONTHS_GEN = [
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
] as const;

function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(".", ",").replace(",0", "")} тыс.`;
  }
  return String(value);
}

function formatCopiesWord(value: number): string {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return "копия";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "копии";
  return "копий";
}

function formatPublishedDay(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "20 окт.";
  const month = MONTHS_GEN[date.getMonth()] ?? "окт.";
  return `${date.getDate()} ${month}`;
}

function formatSpacedInt(value: number): string {
  return value.toLocaleString("ru-RU").replace(/\u00a0/g, " ");
}

function formatTokenCount(value: number): string {
  if (value >= 1e9) {
    return `${(value / 1e9).toFixed(1).replace(".", ",")} млрд`;
  }
  if (value >= 1e6) {
    return `${(value / 1e6).toFixed(value >= 1e7 ? 1 : 2).replace(".", ",")} млн`;
  }
  if (value >= 1000) {
    return `${Math.round(value / 1000)} тыс.`;
  }
  return String(value);
}

function niceAxisMax(value: number): number {
  const power = Math.pow(10, Math.floor(Math.log10(Math.max(value, 1))));
  const steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((candidate) => value / power <= candidate) ?? 10;
  return step * power;
}

function formatCallCount(value: number): string {
  const mod10 = value % 10;
  const mod100 = value % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "вызов"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
        ? "вызова"
        : "вызовов";
  return `${formatSpacedInt(value)} ${word}`;
}

function buildLibraryAnalytics(item: LibraryAgentItem, period: StatsPeriod) {
  let seed = (item.copiesCount % 97) + 5;
  const nextRand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const scale = item.copiesCount * 190;
  const buckets: { value: number; x: string; date: string }[] = [];

  if (period === "d") {
    const end = new Date(2026, 10, 3);
    for (let i = 29; i >= 0; i -= 1) {
      const d = new Date(end);
      d.setDate(end.getDate() - i);
      const wd = (d.getDay() + 6) % 7;
      buckets.push({
        value:
          scale *
          (wd > 4 ? 0.45 : 1) *
          (0.6 + nextRand() * 0.8) *
          (1 + (29 - i) / 60),
        x:
          i % 7 === 2
            ? `${d.getDate()} ${MONTHS_SHORT[d.getMonth()] ?? ""}`
            : "",
        date: `${d.getDate()} ${MONTHS_GEN[d.getMonth()] ?? ""}`,
      });
    }
  } else {
    const seasonal = [
      0.35, 0.7, 0.9, 0.65, 0.4, 0.3, 0.12, 0.18, 0.85, 1, 0.95, 0.35,
    ];
    for (let i = 11; i >= 0; i -= 1) {
      const m = (10 - i + 12) % 12;
      const y = 10 - i < 0 ? 2025 : 2026;
      const mult = seasonal[m] ?? 0.5;
      buckets.push({
        value: scale * 30 * (0.2 + mult * 0.9) * (0.85 + nextRand() * 0.3),
        x: MONTHS_SHORT[m] ?? "",
        date: `${MONTHS_SHORT[m] ?? ""} ${y}`,
      });
    }
  }

  const count = buckets.length;
  const smoothed =
    count > 12
      ? buckets.map((_, idx) => {
          const slice = buckets.slice(
            Math.max(0, idx - 3),
            Math.min(count, idx + 4)
          );
          const sum = slice.reduce((acc, entry) => acc + entry.value, 0);
          return sum / slice.length;
        })
      : buckets.map((entry) => entry.value);

  const totalTokens = Math.round(
    buckets.reduce((acc, entry) => acc + entry.value, 0)
  );
  const ymax = niceAxisMax(Math.max(...smoothed, 1));
  const points: [number, number][] = smoothed.map((val, idx) => [
    ((idx + 0.5) / count) * 628,
    120 - (val / ymax) * 120,
  ]);

  const firstPoint = points[0] ?? [0, 120];
  let line = `M${firstPoint[0].toFixed(1)} ${firstPoint[1].toFixed(1)}`;
  for (let i = 0; i < count - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)] ?? firstPoint;
    const p1 = points[i] ?? firstPoint;
    const p2 = points[i + 1] ?? firstPoint;
    const p3 = points[Math.min(count - 1, i + 2)] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = Math.min(120, p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = Math.min(120, p2[1] - (p3[1] - p1[1]) / 6);
    line += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  const lastPoint = points[count - 1] ?? firstPoint;
  const area = `${line} L${lastPoint[0].toFixed(1)} 120 L${firstPoint[0].toFixed(1)} 120 Z`;

  const periodFactor = period === "d" ? 1 : 9.5;
  const kpis: ChartKpiItem[] = [
    {
      label: "Пользователей",
      value: formatSpacedInt(
        Math.round(Math.round(item.copiesCount * 0.9) * periodFactor)
      ),
      delta: "+14%",
    },
    {
      label: "Чатов",
      value: formatSpacedInt(
        Math.round(Math.round(item.copiesCount * 4.1) * periodFactor)
      ),
      delta: "+9%",
    },
    {
      label: "Сообщений",
      value: formatSpacedInt(
        Math.round(Math.round(item.copiesCount * 52) * periodFactor)
      ),
      delta: "+11%",
    },
    {
      label: "Копий",
      value: formatSpacedInt(
        Math.round(Math.round(item.copiesCount / 9.5) * periodFactor)
      ),
      delta: "+6%",
    },
  ];

  const periodLabel = period === "d" ? " за 30 дней" : " за 12 месяцев";
  const tokensHeaderRight = `${formatTokenCount(totalTokens)}${periodLabel} · все пользователи`;

  const ticks = [
    { label: formatTokenCount(ymax), y: "120px" },
    { label: formatTokenCount(ymax * 0.5), y: "60px" },
    { label: "0", y: "0px" },
  ];

  const autoBreakdown = [
    { name: "Sonnet", share: 0.62, color: "var(--chart-1)" },
    { name: "Haiku", share: 0.24, color: "var(--chart-3)" },
    { name: "Opus", share: 0.08, color: "var(--chart-deep)" },
    { name: "другие", share: 0.06, color: "var(--line-check)" },
  ] as const;

  const modelName = item.model.auto
    ? "Auto"
    : (MODEL_DISPLAY_NAMES[item.model.modelId] ?? item.model.modelId);
  const rawModels: readonly [string, number][] = item.model.auto
    ? [
        ["Auto", 0.86],
        ["Claude Opus 5.5 · вручную", 0.09],
        ["Claude Haiku 5.5 · вручную", 0.05],
      ]
    : [
        [modelName, 0.78],
        ["Auto", 0.22],
      ];
  const topModelShare = rawModels[0]?.[1] ?? 1;
  const models: ChartBarItem[] = rawModels.map(([name, share]) => {
    const isAuto = name === "Auto";
    return {
      name,
      value: formatTokenCount(Math.round(totalTokens * share)),
      percent: Math.round((share / topModelShare) * 100),
      auto: isAuto,
      split: isAuto
        ? autoBreakdown.map((part) => ({
            name: part.name,
            flex: Math.round(part.share * 100),
            color: part.color,
            tip: `${part.name} · ${Math.round(part.share * 100)}% · ${formatTokenCount(Math.round(totalTokens * share * part.share))}`,
          }))
        : undefined,
      caption: isAuto
        ? autoBreakdown
            .map((part) => `${part.name} ${Math.round(part.share * 100)}%`)
            .join(" · ")
        : undefined,
    };
  });

  const enabledPerms = CANONICAL_PERMISSIONS.filter(
    (perm) => item.permissions[perm.id] !== "no"
  );
  const toolWeights = [1, 0.62, 0.35, 0.2];
  const toolMax = toolWeights[0] ?? 1;
  const tools: ChartBarItem[] = enabledPerms.map((perm, idx) => {
    const share = toolWeights[idx] ?? 0.15;
    const calls = Math.round((totalTokens / 900) * share);
    return {
      name: perm.label,
      value: formatCallCount(calls),
      percent: Math.round((share / toolMax) * 100),
    };
  });

  const hueKey = item.icon.kind === "photo" ? "teal" : item.icon.hue;
  const palette = HUE_TOKENS[hueKey] ?? HUE_TOKENS.teal;

  return {
    kpis,
    tokensHeaderRight,
    ticks,
    area,
    line,
    buckets,
    models,
    tools,
    hue: palette?.hue ?? "var(--teal)",
    tint: palette?.tint ?? "var(--teal-tint)",
  };
}

function MemoryBrainIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--stroke-16)"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4.5a4 4 0 0 0-4 4c-1.9.3-3.5 2-3.5 4a4 4 0 0 0 2.5 3.7A3.5 3.5 0 0 0 12 19.5a3.5 3.5 0 0 0 5-3.3 4 4 0 0 0 2.5-3.7c0-2-1.6-3.7-3.5-4a4 4 0 0 0-4-4z" />
      <path d="M12 4.5v15" />
    </svg>
  );
}

export interface AgentLibraryDetailProps {
  item: LibraryAgentItem;
  installedAgent: AgentRecord | null;
  onBack: () => void;
  onInstalled?: (agentId: string) => void;
  onOpenUpdate?: (agent: AgentRecord) => void;
}

/**
 * Полностраничная карточка агента в библиотеке (`AgentLibrary.dc.html@37f6649`):
 * «← Библиотека», герой с `Tile xl`, баннер обновления, вкладки «Обзор» / «Инструкция и модель»,
 * спецификация копии и встроенная аналитика использования.
 */
export function AgentLibraryDetail({
  item,
  installedAgent,
  onBack,
  onInstalled,
  onOpenUpdate,
}: AgentLibraryDetailProps) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);
  const { installLibraryAgent } = useAgentMutations();
  const { data: folderTree } = useQuery(folderTreeQueryOptions());

  const [activeTab, setActiveTab] = useState<DetailTab>("over");
  const [period, setPeriod] = useState<StatsPeriod>("d");
  const [dismissedUpdate, setDismissedUpdate] = useState(false);
  const [addedLocationLabel, setAddedLocationLabel] = useState<string | null>(
    null
  );

  const isAdded = Boolean(
    item.installedAgentId || installedAgent || addedLocationLabel
  );
  const whereLabel = addedLocationLabel ?? "Мои агенты";
  const showUpdateCallout =
    Boolean(installedAgent?.pendingUpdate) && !dismissedUpdate;

  const knowledgeHint = LIB_KNOWLEDGE_HINT[item.id];
  const knowledgeSummary = knowledgeHint
    ? `Автор приложил базу знаний «${knowledgeHint[0]}» · ${knowledgeHint[1]} док. Плюс документы и базы знаний папки, куда добавите`
    : "Автор ничего не приложил: агент работает с документами и базами знаний папки, куда добавите";

  const enabledPermissions = CANONICAL_PERMISSIONS.filter(
    (perm) => item.permissions[perm.id] !== "no"
  );

  const modelDisplay = item.model.auto
    ? "Auto"
    : (MODEL_DISPLAY_NAMES[item.model.modelId] ?? item.model.modelId);

  const analytics = buildLibraryAnalytics(item, period);
  const folders = (folderTree?.folders ?? []).slice(0, 3);

  function handleAddTo(targetLabel: string, isMine: boolean) {
    const installed = installLibraryAgent(item);
    setAddedLocationLabel(targetLabel);
    onInstalled?.(installed.id);
    showToast(
      isMine
        ? `«${item.name}» добавлен в «Мои агенты»`
        : `«${item.name}» добавлен в «${targetLabel}» · раздел «Агенты»`
    );
  }

  function handleCopyLink() {
    showToast("Ссылка скопирована");
  }

  function handleStartChat() {
    router.push(routes.home);
  }

  function handleOpenOwnAgent() {
    router.push(routes.agent({ agent: installedAgent?.id ?? "sv" }));
  }

  const addMenu = (
    <MenuContent align="end" sideOffset={6} className="w-[var(--popover-w)]">
      <div className="px-[var(--space-2)] py-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
        Куда добавить
      </div>
      <MenuItem onClick={() => handleAddTo("Мои агенты", true)}>
        <Tile size="md" tone="accent" icon="agents" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium text-ink">Мои агенты</span>
          <span className="truncate text-[length:var(--text-xs)] text-subtle">
            Во всех папках
          </span>
        </span>
      </MenuItem>
      {folders.length > 0 ? (
        <>
          <div className="px-[var(--space-2)] pt-[var(--space-2)] pb-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint">
            Только в папке
          </div>
          {folders.map((folder) => {
            const tone: TileTone = folder.tone ?? "accent";
            return (
              <MenuItem
                key={folder.id}
                onClick={() => handleAddTo(folder.name, false)}
              >
                <Tile size="md" tone={tone}>
                  {folder.initials}
                </Tile>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-ink">
                    {folder.name}
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] text-subtle">
                    Только в этой папке
                  </span>
                </span>
              </MenuItem>
            );
          })}
        </>
      ) : null}
      <MenuSeparator />
      <div className="flex items-center gap-[var(--space-2)] px-[var(--space-2)] py-[var(--space-1-5)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
        <MemoryBrainIcon />
        <span>Память у агента начнётся с нуля</span>
      </div>
    </MenuContent>
  );

  return (
    <div className="flex flex-col gap-[var(--space-4)] px-[max(var(--space-12),calc((100%-var(--column-w))/2))] pt-[var(--space-5)] pb-[var(--space-10)]">
      <div className="flex items-center gap-[var(--space-2)]">
        <button
          type="button"
          onClick={onBack}
          className="-ml-[var(--space-2)] box-border inline-flex h-[var(--seg-h)] cursor-pointer items-center justify-center gap-[var(--space-1)] rounded-pill border border-transparent bg-transparent px-[var(--space-2-5)] font-[inherit] text-[length:var(--text-xs)] leading-[var(--leading-snug)] font-medium text-muted hover:bg-hover focus-visible:outline-[length:var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring)] focus-visible:outline-accent"
        >
          <Icon name="arrow-left" size="md" aria-hidden />
          <span>Библиотека</span>
        </button>

        <div className="ml-auto flex flex-none items-center gap-[var(--space-1-5)]">
          <IconButton
            label="Скопировать ссылку"
            tooltip="Скопировать ссылку"
            onClick={handleCopyLink}
          >
            <Icon name="link" size="md" />
          </IconButton>

          {!isAdded ? (
            <IconButton
              label="Попробовать в чате без папки"
              tooltip="Попробовать в чате без папки"
              onClick={handleStartChat}
            >
              <Icon name="chat" size="md" />
            </IconButton>
          ) : null}

          {item.isOwn ? (
            <IconButton
              label="Открыть вашего агента"
              tooltip="Открыть вашего агента"
              onClick={handleOpenOwnAgent}
            >
              <Icon name="pencil" size="md" />
            </IconButton>
          ) : null}

          <span className="inline-flex items-center gap-[var(--space-2)]">
            {isAdded ? (
              <>
                <Menu>
                  <MenuTrigger
                    render={
                      <Button variant="outline">
                        <Icon
                          name="check"
                          size="sm"
                          className="text-success"
                          aria-hidden
                        />
                        <span>{whereLabel}</span>
                        <Icon name="chevron-down" size="sm" aria-hidden />
                      </Button>
                    }
                  />
                  {addMenu}
                </Menu>
                <Button variant="primary" onClick={handleStartChat}>
                  <Icon name="chat" size="md" aria-hidden />
                  <span>Начать чат</span>
                </Button>
              </>
            ) : (
              <Menu>
                <MenuTrigger
                  render={
                    <Button variant="primary">
                      <Icon name="plus" size="md" aria-hidden />
                      <span>Добавить</span>
                      <Icon name="chevron-down" size="sm" aria-hidden />
                    </Button>
                  }
                />
                {addMenu}
              </Menu>
            )}
          </span>
        </div>
      </div>

      <div className="flex items-start gap-[var(--space-4)]">
        <AgentGlyph icon={item.icon} size="xl" />
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-1)]">
          <h1 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold tracking-[-0.01em] text-ink">
            {item.name}
          </h1>
          <p className="m-0 text-[length:var(--text-base)] leading-[var(--leading-relaxed)] text-muted">
            {item.description}
          </p>
          <span className="flex flex-wrap items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)] leading-[var(--leading-ui)] text-subtle">
            <span className="inline-flex items-center gap-[var(--space-1)]">
              <span>{item.author}</span>
              {item.official ? (
                <span
                  title="Шаблон Luminescence"
                  className="inline-flex size-[var(--spin-size)] items-center justify-center rounded-pill bg-accent text-on-ink"
                >
                  <Icon name="check" size="xs" aria-hidden />
                </span>
              ) : null}
            </span>
            <span
              aria-hidden="true"
              className="size-[var(--space-0-5)] rounded-pill bg-line-check"
            />
            <span>{item.category}</span>
            <span
              aria-hidden="true"
              className="size-[var(--space-0-5)] rounded-pill bg-line-check"
            />
            <span>{`${formatCompactNumber(item.copiesCount)} ${formatCopiesWord(item.copiesCount)}`}</span>
            <span
              aria-hidden="true"
              className="size-[var(--space-0-5)] rounded-pill bg-line-check"
            />
            <span>{formatPublishedDay(item.publishedAt)}</span>
          </span>
        </div>
      </div>

      {showUpdateCallout && installedAgent ? (
        <section
          aria-label="Доступное обновление агента"
          className="flex flex-col gap-[var(--space-2)]"
        >
          <h2 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
            Вышла новая версия
          </h2>
          <div className="relative flex items-center gap-[var(--space-3)] overflow-hidden rounded-lg border border-line bg-surface py-[var(--space-3)] pr-[var(--space-4)] pl-[calc(var(--space-4)+var(--gutter-w))] before:absolute before:inset-y-0 before:left-0 before:w-[var(--gutter-w)] before:bg-accent before:content-['']">
            <p className="m-0 flex-1 text-[length:var(--text-sm)] leading-[var(--leading-normal)] text-ink-body">
              {item.id === "l1"
                ? DEFAULT_UPDATE_NOTE
                : (installedAgent.pendingUpdate?.note ?? DEFAULT_UPDATE_NOTE)}
            </p>
            <div className="flex shrink-0 items-center gap-[var(--space-2)]">
              <Button variant="ghost" onClick={() => setDismissedUpdate(true)}>
                Не сейчас
              </Button>
              <Button
                variant="primary"
                onClick={() => onOpenUpdate?.(installedAgent)}
              >
                Обновить
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      <SegmentedControl
        label="Раздел карточки агента"
        options={DETAIL_TABS}
        value={activeTab}
        onValueChange={setActiveTab}
      />

      {activeTab === "over" ? (
        <div className="flex flex-col gap-[var(--space-5)]">
          <section className="flex flex-col gap-[var(--space-2)]">
            <h2 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
              Что получит ваша копия
            </h2>
            <div className="box-border w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
              <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2-5)]">
                <Tile size="md" tone="rail" icon="file-text" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] text-ink">
                    Инструкция
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    Открыта — сможете поменять у себя
                  </span>
                </span>
              </div>
              <hr className="m-0 h-px border-0 bg-line" />
              <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2-5)]">
                <Tile size="md" tone="rail" icon="sliders-horizontal" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] text-ink">
                    Модель и права
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    Как у автора, по умолчанию. Поиск и правка (через дифф) —
                    всегда, интернет и создание — спрашивать; поменяете у себя
                  </span>
                </span>
              </div>
              <hr className="m-0 h-px border-0 bg-line" />
              <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2-5)]">
                <Tile size="md" tone="rail" icon="database" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] text-ink">
                    Знания
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    {knowledgeSummary}
                  </span>
                </span>
              </div>
              <hr className="m-0 h-px border-0 bg-line" />
              <div className="flex items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2-5)]">
                <Tile size="md" tone="rail">
                  <MemoryBrainIcon />
                </Tile>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[length:var(--text-base)] text-ink">
                    Память
                  </span>
                  <span className="truncate text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                    Начнётся с нуля и будет своей в каждой папке
                  </span>
                </span>
              </div>
            </div>
          </section>

          <Chart>
            <div className="flex items-center justify-between text-[length:var(--text-base)] font-semibold text-ink">
              <span>Использование</span>
              <SegmentedControl
                label="Период использования"
                autoWidth
                options={PERIOD_OPTIONS}
                value={period}
                onValueChange={setPeriod}
              />
            </div>

            <ChartKpis items={analytics.kpis} />

            <ChartCard title="Токены" headerRight={analytics.tokensHeaderRight}>
              <div className="relative mt-[var(--space-3)] flex gap-[var(--space-2)]">
                <div className="relative flex h-[calc(var(--space-10)*3)] w-[var(--tile-52)] flex-col justify-between text-right text-[length:var(--text-2xs)] text-subtle">
                  {analytics.ticks.map((tick) => (
                    <span key={tick.label}>{tick.label}</span>
                  ))}
                </div>
                <div className="relative min-w-0 flex-1">
                  <div className="relative box-content h-[calc(var(--space-10)*3)] border-t border-b border-t-fill border-b-line-control">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/2 h-px bg-fill"
                    />
                    <svg
                      viewBox="0 0 628 120"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="absolute inset-0 size-full overflow-visible"
                    >
                      <path
                        d={analytics.area}
                        fill={analytics.tint}
                        opacity={0.7}
                      />
                      <path
                        d={analytics.line}
                        fill="none"
                        stroke={analytics.hue}
                        strokeWidth="var(--stroke-16)"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                  <div className="mt-[var(--space-1-5)] flex text-[length:var(--text-2xs)] text-subtle">
                    {analytics.buckets.map((bucket) => (
                      <span
                        key={bucket.date}
                        className="min-w-0 flex-1 text-center whitespace-nowrap"
                      >
                        {bucket.x}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </ChartCard>

            <div className="grid grid-cols-2 gap-[var(--space-2-5)]">
              <ChartCard title="По моделям">
                <div className="mt-[var(--space-3)] flex flex-col gap-[var(--space-3)]">
                  {analytics.models.map((model) => (
                    <div key={model.name} className="flex flex-col">
                      <div className="flex items-center gap-[var(--space-1-5)] text-[length:var(--text-sm)]">
                        {model.auto ? (
                          <Icon name="quick-actions" size="md" aria-hidden />
                        ) : null}
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate",
                            model.auto && "text-accent-ink"
                          )}
                        >
                          {model.name}
                        </span>
                        <span className="text-subtle tabular-nums">
                          {model.value}
                        </span>
                      </div>
                      {model.split ? (
                        <ChartSplit
                          width={`${model.percent}%`}
                          segments={model.split.map((segment) => ({
                            pct: segment.flex,
                            color: segment.color,
                            tip: segment.tip,
                          }))}
                        />
                      ) : (
                        <div className="mt-[var(--space-1)] h-[var(--space-1)] rounded-2xs bg-fill">
                          <div
                            className="block h-full rounded-2xs bg-chart-2"
                            style={{ width: `${model.percent}%` }}
                          />
                        </div>
                      )}
                      {model.caption ? (
                        <div className="mt-[var(--space-1)] text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-subtle">
                          {model.caption}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </ChartCard>

              <ChartCard title="Вызовы инструментов">
                <ChartBars items={analytics.tools} />
              </ChartCard>
            </div>
          </Chart>
        </div>
      ) : (
        <div className="flex flex-col gap-[var(--space-5)]">
          <section className="flex flex-col gap-[var(--space-2)]">
            <h2 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
              Инструкция
            </h2>
            <div className="box-border w-full min-w-0 rounded-lg border border-line bg-surface px-[var(--space-4)] py-[var(--space-3)] text-[length:var(--text-base)] leading-[var(--leading-relaxed)] whitespace-pre-wrap text-ink-body">
              {item.instruction}
            </div>
          </section>

          <section className="flex flex-col gap-[var(--space-2)]">
            <h2 className="m-0 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
              Модель
            </h2>
            <div className="box-border w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
              <div className="flex min-h-[var(--palette-row-h)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2)]">
                <span className="flex-[0_0_calc(var(--space-10)*4)] text-[length:var(--text-base)] text-subtle">
                  Модель
                </span>
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] text-ink">
                  <span
                    className={cn(
                      "inline-flex items-center gap-[var(--space-1-5)] font-medium",
                      item.model.auto ? "text-accent-ink" : "text-ink"
                    )}
                  >
                    {item.model.auto ? (
                      <Icon name="quick-actions" size="md" aria-hidden />
                    ) : null}
                    <span>{modelDisplay}</span>
                  </span>
                </span>
              </div>
              <hr className="m-0 h-px border-0 bg-line" />
              <div className="flex min-h-[var(--palette-row-h)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2)]">
                <span className="flex-[0_0_calc(var(--space-10)*4)] text-[length:var(--text-base)] text-subtle">
                  Глубина рассуждений
                </span>
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] text-ink">
                  {DEPTH_LABELS[item.model.depth]}
                </span>
              </div>
              <hr className="m-0 h-px border-0 bg-line" />
              <div className="flex min-h-[var(--palette-row-h)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2)]">
                <span className="flex-[0_0_calc(var(--space-10)*4)] text-[length:var(--text-base)] text-subtle">
                  Длинная история
                </span>
                <span className="min-w-0 flex-1 text-[length:var(--text-base)] text-ink">
                  {HISTORY_LABELS[item.model.history]}
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-[var(--space-2)]">
            <div className="flex items-center gap-[var(--space-2)]">
              <h2 className="m-0 flex-1 text-[length:var(--text-base)] leading-[var(--leading-ui)] font-semibold text-ink">
                Права и инструменты
              </h2>
              <span className="text-[length:var(--text-xs)] leading-[var(--leading-snug)] text-faint tabular-nums">
                {`${enabledPermissions.length} из ${CANONICAL_PERMISSIONS.length}`}
              </span>
            </div>
            <div className="box-border w-full min-w-0 overflow-hidden rounded-lg border border-line bg-surface">
              {enabledPermissions.map((perm, index) => (
                <div key={perm.id}>
                  {index > 0 ? (
                    <hr className="m-0 h-px border-0 bg-line" />
                  ) : null}
                  <div className="flex min-h-[var(--palette-row-h)] items-center gap-[var(--space-3)] px-[var(--space-4)] py-[var(--space-2)]">
                    <Tile
                      size="md"
                      tone="rail"
                      icon={PERMISSION_ICONS[perm.id]}
                    />
                    <span className="text-[length:var(--text-base)] text-ink">
                      {perm.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
