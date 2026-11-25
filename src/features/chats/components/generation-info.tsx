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
    swatch: "bg-muted-foreground",
  },
  "tool-specs": { label: "Описание инструментов", swatch: "bg-edge" },
  "step-markup": { label: "Служебная разметка шагов", swatch: "bg-input" },
  "user-message": { label: "Ваше сообщение", swatch: "bg-warning" },
  "answer-text": { label: "Текст ответа", swatch: "bg-success" },
  reasoning: { label: "Рассуждения", swatch: "bg-accent" },
  "tool-arguments": { label: "Аргументы вызовов", swatch: "bg-info" },
};

/** Узкая доля всё равно видна на полосе. */
const MIN_BAR_PERCENT = 0.6;

/** Сведения о генерации: токены, вызовы, источники, стоимость и время. */
export function GenerationInfo({
  message,
  onClose,
}: {
  message: FinishedAnswer;
  onClose: () => void;
}) {
  const { generation } = message;
  const { headline, kpis } = generationSummary(message);
  const calls = toolCallCount(message);

  return (
    <section
      aria-label="Сведения о генерации"
      className="rounded-xl border-border text-foreground border bg-surface text-ui"
    >
      <header className="flex items-center gap-2 pt-3 pr-2.5 pb-0 pl-4">
        <h3 className="text-body font-semibold">Сведения о генерации</h3>
        <span className="text-subtle-foreground min-w-0 flex-1 truncate">
          {headline}
        </span>
        <IconButton size="sm" label="Закрыть сведения" onClick={onClose}>
          <Icon name="close" size="md" />
        </IconButton>
      </header>
      <dl className="grid grid-cols-4 gap-4 px-4 pt-3 pb-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-meta text-subtle-foreground">{kpi.label}</dt>
            <dd className="text-[16px] leading-[1.3] font-semibold tabular-nums">
              {kpi.value}
            </dd>
            <dd className="text-meta text-edge truncate">{kpi.note}</dd>
          </div>
        ))}
      </dl>
      <div className="border-separator grid grid-cols-2 gap-7 border-t p-4">
        <TokenBreakdown title="Вход" shares={generation.input} />
        <TokenBreakdown title="Выход" shares={generation.output} />
      </div>
      <div className="border-separator grid grid-cols-2 gap-7 border-t p-4">
        <StatList
          title={`Инструменты · ${formatCount(calls, CALL_FORMS)}`}
          rows={generation.tools.map((tool) => ({
            label: tool.name,
            value: `${tool.calls} · ${formatSeconds(tool.durationMs)} · ${tool.result}`,
          }))}
          monoLabels
        />
        <StatList
          title={`Время · ${formatSeconds(answerDuration(message))}`}
          rows={generation.phases.map((phase) => ({
            label: phase.label,
            value: formatSeconds(phase.durationMs),
          }))}
        />
      </div>
    </section>
  );
}

function TokenBreakdown({
  title,
  shares,
}: {
  title: string;
  shares: TokenShare[];
}) {
  const total = sumTokens(shares);
  const describe = (share: TokenShare) =>
    `${TOKEN_SHARE[share.kind].label} ${formatInteger(share.tokens)}`;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline gap-1.5">
        <h4 className="text-foreground font-semibold">{title}</h4>
        <span className="text-subtle-foreground tabular-nums">
          {formatInteger(total)} {pluralize(total, TOKEN_FORMS)}
        </span>
      </div>
      <div
        role="img"
        aria-label={shares.map(describe).join(", ")}
        className="flex h-1.5 gap-0.5"
      >
        {shares.map((share) => (
          <span
            key={share.kind}
            className={cn(
              "min-w-[3px] rounded-[3px]",
              TOKEN_SHARE[share.kind].swatch
            )}
            style={{
              width: `${Math.max(MIN_BAR_PERCENT, (share.tokens / total) * 100)}%`,
            }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-[5px]">
        {shares.map((share) => (
          <li key={share.kind} className="flex items-baseline gap-2">
            <span
              aria-hidden
              className={cn(
                "size-2 shrink-0 translate-y-[-1px] rounded-full",
                TOKEN_SHARE[share.kind].swatch
              )}
            />
            <span className="min-w-0 flex-1">
              {TOKEN_SHARE[share.kind].label}
              {share.note && (
                <span className="text-subtle-foreground"> · {share.note}</span>
              )}
            </span>
            <span className="tabular-nums">{formatInteger(share.tokens)}</span>
            <span className="text-edge w-[34px] text-right tabular-nums">
              {formatShare(share.tokens, total)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatList({
  title,
  rows,
  monoLabels = false,
}: {
  title: string;
  rows: { label: string; value: string }[];
  monoLabels?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <h4 className="font-semibold">{title}</h4>
      <ul className="flex flex-col gap-1.5">
        {rows.map((row) => (
          <li key={row.label} className="flex items-baseline gap-2">
            <span
              className={cn(
                "min-w-0 flex-1",
                monoLabels && "text-meta font-mono"
              )}
            >
              {row.label}
            </span>
            <span className="text-subtle-foreground tabular-nums">
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
