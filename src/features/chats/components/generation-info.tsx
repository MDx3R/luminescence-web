import { Icon } from "@/components/icon";
import { IconButton } from "@/components/ui/icon-button";
import {
  answerDuration,
  generationSummary,
  sumTokens,
  toolCallCount,
} from "@/features/chats/answer";
import type {
  FinishedAnswer,
  TokenShare,
  TokenShareKind,
} from "@/features/chats/model";
import { formatInteger, formatSeconds, formatShare } from "@/lib/format";
import { formatCount, pluralize } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { CALL_FORMS, TOKEN_FORMS } from "@/lib/word-forms";

/** Доли из токенов: info, accent, success, muted, faint, line-control, wait. */
const TOKEN_SHARE: Record<TokenShareKind, { label: string; swatch: string }> = {
  "tool-results": { label: "Результаты инструментов", swatch: "bg-info" },
  "source-fragments": { label: "Фрагменты источников", swatch: "bg-accent" },
  "system-prompt": {
    label: "Системный промпт",
    swatch: "bg-muted",
  },
  "tool-specs": { label: "Описание инструментов", swatch: "bg-faint" },
  "step-markup": { label: "Служебная разметка шагов", swatch: "bg-line-control" },
  "user-message": { label: "Ваше сообщение", swatch: "bg-wait" },
  "answer-text": { label: "Текст ответа", swatch: "bg-success" },
  reasoning: { label: "Рассуждения", swatch: "bg-accent" },
  "tool-arguments": { label: "Аргументы вызовов", swatch: "bg-info" },
};

/** Сведения о генерации: токены, вызовы, источники, стоимость и время. */
export function GenerationInfo({
  message,
  onClose,
  headlineOverride,
  kpisOverride,
  durationOverrideMs,
  toolCallsSuffix = "",
}: {
  message: FinishedAnswer;
  onClose: () => void;
  headlineOverride?: string;
  kpisOverride?: { label: string; value: string; note: string }[];
  durationOverrideMs?: number;
  toolCallsSuffix?: string;
}) {
  const { generation } = message;
  const summary = generationSummary(message);
  const headline = headlineOverride ?? summary.headline;
  const kpis = kpisOverride ?? summary.kpis;
  const calls = toolCallCount(message);
  const totalDurationMs = durationOverrideMs ?? answerDuration(message);

  return (
    <section
      aria-label="Сведения о генерации"
      className="rounded-[var(--radius-lg)] border border-line bg-surface text-ink"
    >
      <header className="flex items-center gap-[var(--space-2)] pt-[var(--space-3)] pr-[var(--space-2)] pb-0 pl-[var(--space-4)]">
        <h3 className="text-[16px] leading-[1.4] font-semibold">
          Сведения о генерации
        </h3>
        <span className="min-w-0 flex-1 text-[14px] leading-[1.4] text-subtle">
          {headline}
        </span>
        <IconButton size="sm" label="Закрыть сведения" onClick={onClose}>
          <Icon name="close" size="md" />
        </IconButton>
      </header>
      <dl className="grid grid-cols-2 gap-[var(--space-4)] px-[var(--space-4)] pt-[var(--space-3)] pb-[var(--space-4)]">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="flex min-w-0 flex-col gap-[var(--space-0-5)]"
          >
            <dt className="text-[12px] leading-[1.35] text-subtle">
              {kpi.label}
            </dt>
            <dd className="text-[16px] leading-[1.4] font-semibold tabular-nums">
              {kpi.value}
            </dd>
            <dd className="text-[12px] leading-[1.35] text-faint">
              {kpi.note}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-[var(--space-2)] border-t border-fill p-[var(--space-4)]">
        <TokenBreakdown title="Вход" shares={generation.input} />
      </div>
      <div className="flex flex-col gap-[var(--space-2)] border-t border-fill p-[var(--space-4)]">
        <TokenBreakdown title="Выход" shares={generation.output} />
      </div>
      <div className="grid grid-cols-2 gap-[var(--space-6)] border-t border-fill p-[var(--space-4)]">
        <StatList
          title="Инструменты"
          subtitle={formatCount(calls, CALL_FORMS)}
          rows={generation.tools.map((tool) => ({
            label: tool.name,
            value: `${tool.calls}${toolCallsSuffix} · ${formatSeconds(tool.durationMs)} · ${tool.result}`,
          }))}
        />
        <StatList
          title="Время"
          subtitle={formatSeconds(totalDurationMs)}
          rows={generation.phases.map((phase) => ({
            label: phase.label,
            value: formatSeconds(phase.durationMs),
          }))}
        />
      </div>
    </section>
  );
}

/** Целые проценты долей, сумма ровно 100%, минимум 1% на каждую долю. */
function sharePercents(shares: TokenShare[], total: number): number[] {
  if (shares.length === 0 || total <= 0) return [];
  const raw = shares.map((s) => Math.max(1, Math.round((s.tokens / total) * 100)));
  const diff = 100 - raw.reduce((sum, v) => sum + v, 0);
  if (diff !== 0) {
    let maxIdx = 0;
    let maxVal = raw[0] ?? 0;
    for (let i = 1; i < raw.length; i++) {
      const val = raw[i] ?? 0;
      if (val > maxVal) {
        maxVal = val;
        maxIdx = i;
      }
    }
    raw[maxIdx] = Math.max(1, maxVal + diff);
  }
  return raw;
}

function TokenBreakdown({
  title,
  shares,
}: {
  title: string;
  shares: TokenShare[];
}) {
  const total = sumTokens(shares);
  const widths = sharePercents(shares, total);
  const describe = (share: TokenShare) =>
    `${TOKEN_SHARE[share.kind].label} ${formatInteger(share.tokens)}`;

  return (
    <>
      <h4 className="text-[14px] leading-[1.4] font-semibold">
        {`${title} `}
        <span className="font-normal text-subtle">
          {`· ${formatInteger(total).replace(/\u00a0/g, " ")} ${pluralize(total, TOKEN_FORMS)}`}
        </span>
      </h4>
      <div
        role="img"
        aria-label={shares.map(describe).join(", ")}
        className="flex h-[var(--space-1-5)] gap-[var(--space-0-5)]"
      >
        {shares.map((share, i) => (
          <span
            key={share.kind}
            className={cn(
              "block min-w-[var(--space-1)] rounded-pill",
              TOKEN_SHARE[share.kind].swatch
            )}
            style={{
              width: `${widths[i] ?? 1}%`,
            }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-[var(--space-1)] text-[14px] leading-[1.4]">
        {shares.map((share) => (
          <li
            key={share.kind}
            className="flex min-w-0 items-baseline gap-[var(--space-2)]"
          >
            <span
              aria-hidden
              className={cn(
                "size-[var(--space-2)] shrink-0 rounded-pill",
                TOKEN_SHARE[share.kind].swatch
              )}
            />
            <span className="min-w-0 flex-1">
              {share.note
                ? `${TOKEN_SHARE[share.kind].label} `
                : TOKEN_SHARE[share.kind].label}
              {share.note && (
                <span className="text-subtle">{`· ${share.note}`}</span>
              )}
            </span>
            <span className="ml-auto tabular-nums">
              {formatInteger(share.tokens).replace(/\u00a0/g, " ")}
            </span>
            <span className="w-[var(--space-8)] shrink-0 text-right text-faint tabular-nums">
              {formatShare(share.tokens, total)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function StatList({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <div className="flex flex-col gap-[var(--space-2)]">
      <h4 className="text-[14px] leading-[1.4] font-semibold">
        {`${title} `}
        <span className="font-normal text-subtle">
          {`· ${subtitle.replace(/\u00a0/g, " ")}`}
        </span>
      </h4>
      <ul className="flex flex-col gap-[var(--space-1)] text-[14px] leading-[1.4]">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex min-w-0 items-baseline gap-[var(--space-2)]"
          >
            <span className="min-w-0 flex-1">{row.label}</span>
            <span className="ml-auto text-subtle tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
