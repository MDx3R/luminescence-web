import { X } from "lucide-react";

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
import { CALL_FORMS, TOKEN_FORMS } from "@/features/chats/word-forms";
import { formatInteger, formatSeconds, formatShare } from "@/lib/format";
import { formatCount, pluralize } from "@/lib/plural";
import { cn } from "@/lib/utils";

const TOKEN_SHARE: Record<TokenShareKind, { label: string; swatch: string }> = {
  "tool-results": { label: "Результаты инструментов", swatch: "bg-tool" },
  "source-fragments": { label: "Фрагменты источников", swatch: "bg-source" },
  "system-prompt": {
    label: "Системный промпт",
    swatch: "bg-muted-foreground",
  },
  "tool-specs": { label: "Описание инструментов", swatch: "bg-edge" },
  "step-markup": { label: "Служебная разметка шагов", swatch: "bg-input" },
  "user-message": { label: "Ваше сообщение", swatch: "bg-accent" },
  "answer-text": { label: "Текст ответа", swatch: "bg-success" },
  reasoning: { label: "Рассуждения", swatch: "bg-accent" },
  "tool-arguments": { label: "Аргументы вызовов", swatch: "bg-tool" },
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
      className="max-w-[560px] rounded-card border border-border bg-surface text-label"
    >
      <header className="flex items-center gap-2 border-b border-separator px-3 py-[9px]">
        <h3 className="text-ui font-semibold">Сведения о генерации</h3>
        <span className="flex-1 truncate text-subtle-foreground">
          {headline}
        </span>
        <IconButton size="xs" label="Закрыть сведения" onClick={onClose}>
          <X className="size-3! stroke-[2.4]" />
        </IconButton>
      </header>
      <dl className="grid grid-cols-4 divide-x divide-separator border-b border-separator">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="flex flex-col px-3 py-2">
            <dt className="text-caption text-subtle-foreground">{kpi.label}</dt>
            <dd className="text-body font-semibold">{kpi.value}</dd>
            <dd className="truncate text-caption text-subtle-foreground">
              {kpi.note}
            </dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-4 p-3">
        <TokenBreakdown title="Вход" shares={generation.input} />
        <TokenBreakdown title="Выход" shares={generation.output} />
      </div>
      <div className="grid grid-cols-2 gap-4 px-3 pb-3">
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
        <h4 className="font-semibold">{title}</h4>
        <span className="text-subtle-foreground">
          {formatInteger(total)} {pluralize(total, TOKEN_FORMS)}
        </span>
      </div>
      <div
        role="img"
        aria-label={shares.map(describe).join(", ")}
        className="flex h-2 overflow-hidden rounded bg-separator"
      >
        {shares.map((share) => (
          <span
            key={share.kind}
            className={cn(
              "shadow-[inset_-1px_0_0_var(--color-surface)]",
              TOKEN_SHARE[share.kind].swatch
            )}
            style={{
              width: `${Math.max(MIN_BAR_PERCENT, (share.tokens / total) * 100)}%`,
            }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-[3px]">
        {shares.map((share) => (
          <li key={share.kind} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                "size-2 shrink-0 rounded-[2px]",
                TOKEN_SHARE[share.kind].swatch
              )}
            />
            <span className="min-w-0 flex-1 text-body-foreground">
              {TOKEN_SHARE[share.kind].label}
              {share.note && (
                <span className="text-subtle-foreground"> · {share.note}</span>
              )}
            </span>
            <span className="font-mono text-caption">
              {formatInteger(share.tokens)}
            </span>
            <span className="w-[34px] text-right font-mono text-caption text-subtle-foreground">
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
    <div className="flex flex-col gap-1">
      <h4 className="font-semibold">{title}</h4>
      <ul className="flex flex-col gap-1">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center gap-2">
            <span
              className={cn(
                "flex-1",
                monoLabels ? "font-mono text-meta" : "text-body-foreground"
              )}
            >
              {row.label}
            </span>
            <span
              className={cn(
                "text-subtle-foreground",
                !monoLabels && "font-mono text-caption"
              )}
            >
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
