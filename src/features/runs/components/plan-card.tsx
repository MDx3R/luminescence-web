"use client";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { anchorElementId, eventAnchor } from "@/features/runs/anchors";
import { OrchestratorMessage } from "@/features/runs/components/feed-messages";
import { OrchestratorBadge } from "@/features/runs/components/run-badges";
import type { PlanStatus } from "@/features/runs/model";
import { confirmQuestion } from "@/features/runs/narration";
import { findTemplate } from "@/features/runs/progress";
import {
  useFeedHighlight,
  useRunStore,
} from "@/features/runs/store/run-store-context";
import { cn } from "@/lib/utils";

const PLAN_RESULT: Record<Exclude<PlanStatus, "proposed">, string> = {
  running: "Выполняется",
  done: "Выполнен",
  edited: "Запрос вернулся в поле ввода",
  cancelled: "План отменён",
};

/**
 * План оркестратора: всё, чего нет в ходе графа, сначала показывается
 * планом и выполняется только после «Выполнить».
 */
export function PlanCard({
  eventId,
  planId,
}: {
  eventId: string;
  planId: string;
}) {
  const context = useRunStore((state) => state.context);
  const plan = useRunStore((state) => state.run.plans[planId]);
  const runPlan = useRunStore((state) => state.runPlan);
  const editPlan = useRunStore((state) => state.editPlan);
  const cancelPlan = useRunStore((state) => state.cancelPlan);
  const anchor = eventAnchor(eventId);
  const highlighted = useFeedHighlight(anchor);
  if (!plan) throw new Error(`Нет плана ${planId}`);
  const offGraph = findTemplate(context, plan.templateId).scope === "off-graph";

  return (
    <section
      id={anchorElementId(anchor)}
      aria-label="План оркестратора"
      className={cn(
        "ml-8 flex flex-col gap-[9px] rounded-card border border-dashed border-accent-border bg-plan-surface px-3.5 pt-[11px] pb-3 transition-shadow duration-300",
        highlighted && "ring-3 ring-accent/25"
      )}
    >
      <header className="flex items-center gap-2">
        <OrchestratorBadge />
        <h3 className="text-body font-semibold">План оркестратора</h3>
        <span className="rounded-lg border border-dashed border-off-graph px-1.5 py-px text-micro text-link">
          {offGraph ? "вне графа" : `по графу v${context.chat.graph.version}`}
        </span>
      </header>
      <dl className="flex flex-col gap-[9px]">
        {plan.rows.map((row) => (
          <div key={row.label} className="flex gap-2.5 text-ui leading-normal">
            <dt className="w-[72px] shrink-0 text-subtle-foreground">
              {row.label}
            </dt>
            <dd className="min-w-0 flex-1">{row.value}</dd>
          </div>
        ))}
      </dl>
      {plan.status === "proposed" ? (
        <div className="mt-0.5 flex items-center gap-1.5">
          <Button variant="primary" onClick={() => runPlan(planId)}>
            Выполнить
          </Button>
          <Tooltip>
            <TooltipTrigger
              render={<Button onClick={() => editPlan(planId)} />}
            >
              Изменить
            </TooltipTrigger>
            <TooltipContent>Запрос вернётся в поле ввода</TooltipContent>
          </Tooltip>
          <Button variant="ghost" onClick={() => cancelPlan(planId)}>
            Отмена
          </Button>
        </div>
      ) : (
        <p className="text-label text-muted-foreground">
          {plan.status === "running" && offGraph
            ? `${PLAN_RESULT.running} · шаг ниже отмечен «вне графа»`
            : PLAN_RESULT[plan.status]}
        </p>
      )}
    </section>
  );
}

/** Оркестратор переспрашивает, не ответ ли сообщение на HILT. */
export function ConfirmMessage({
  eventId,
  confirmId,
}: {
  eventId: string;
  confirmId: string;
}) {
  const context = useRunStore((state) => state.context);
  const confirm = useRunStore((state) => state.run.confirms[confirmId]);
  const visit = useRunStore((state) =>
    confirm ? state.run.visits[confirm.visitId] : undefined
  );
  const resolveConfirm = useRunStore((state) => state.resolveConfirm);
  if (!confirm || !visit) throw new Error(`Нет переспроса ${confirmId}`);
  const { question, accept, choice } = confirmQuestion(context, visit.nodeId);
  const open = confirm.status === "proposed" && !visit.decision;

  return (
    <OrchestratorMessage
      id={anchorElementId(eventAnchor(eventId))}
      text={question}
    >
      <div className="mt-1.5 flex items-center gap-1.5">
        {open ? (
          <>
            <Button
              variant="primary"
              onClick={() => resolveConfirm(confirmId, true)}
            >
              {accept}
            </Button>
            <Button onClick={() => resolveConfirm(confirmId, false)}>
              Нет, это другое
            </Button>
          </>
        ) : (
          <p className="text-label text-muted-foreground">
            {confirm.status === "accepted"
              ? `Вы подтвердили «${choice}»`
              : confirm.status === "declined"
                ? "Не ответ на HILT: карточка по-прежнему ждёт вас"
                : "HILT уже решён"}
          </p>
        )}
      </div>
    </OrchestratorMessage>
  );
}
