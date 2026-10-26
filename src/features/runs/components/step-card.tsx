"use client";

import { ChevronRight, History } from "lucide-react";

import { ParallelIcon, StopGlyph } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { anchorElementId, stepAnchor } from "@/features/runs/anchors";
import {
  AgentAvatar,
  DoneCheck,
  OffGraphTag,
  OrchestratorBadge,
  StepActivityLine,
  StepPhaseLabel,
} from "@/features/runs/components/run-badges";
import { StepFiles } from "@/features/runs/components/step-files";
import { parallelColumnOf, primarySteps } from "@/features/runs/context";
import { formatMinutes } from "@/features/runs/format";
import { nextColumnLabel } from "@/features/runs/narration";
import { stageLabel } from "@/features/runs/route";
import {
  describeStep,
  quoteNotes,
  traceSummary,
} from "@/features/runs/step-view";
import {
  useFeedHighlight,
  useRunStore,
} from "@/features/runs/store/run-store-context";
import { cn } from "@/lib/utils";

/**
 * Шаг агента в ленте: свёрнут до того, что агент делает, или до его итога
 * и файлов. Весь ход работы — в истории агента.
 */
export function StepCard({
  stepId,
  rail,
}: {
  stepId: string;
  /** Карточка внутри параллельного этапа: линия слева от этапа. */
  rail?: "middle" | "last";
}) {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  const openHistory = useRunStore((state) => state.openHistory);
  const stopStep = useRunStore((state) => state.stopStep);
  const anchor = stepAnchor(stepId);
  const highlighted = useFeedHighlight(anchor);
  const view = describeStep(context, run, stepId);
  const done = view.phase === "done";

  return (
    <article
      id={anchorElementId(anchor)}
      aria-label={view.title}
      className={cn(
        "relative rounded-[10px] border bg-surface transition-shadow duration-300",
        view.offGraph ? "border-dashed border-accent-border" : "border-border",
        rail ? "ml-[52px]" : "ml-8",
        highlighted && "ring-3 ring-accent/28"
      )}
    >
      {rail && <StageRail last={rail === "last"} />}
      <header className="flex items-center gap-2 pt-[9px] pr-2.5 pl-3">
        <AgentAvatar agent={view.agent} />
        <h3 className="text-body font-semibold whitespace-nowrap">
          {view.title}
        </h3>
        {view.offGraph && <OffGraphTag />}
        {!rail && view.stage && (
          <span className="text-meta whitespace-nowrap text-subtle-foreground">
            {view.stage}
          </span>
        )}
        <span className="flex-1" />
        {view.phase === "done" ? (
          <span className="inline-flex items-center gap-[5px] text-meta text-subtle-foreground">
            <DoneCheck />
            {view.stats && formatMinutes(view.stats.minutes)}
          </span>
        ) : (
          <StepPhaseLabel phase={view.phase} />
        )}
        {view.stoppable && (
          <IconButton
            label="Остановить агента · остальные продолжат"
            aria-label={`Остановить агента ${view.title}`}
            tooltipAlign="end"
            onClick={() => stopStep(stepId)}
            className="size-6 [&_svg]:size-[11px]"
          >
            <StopGlyph />
          </IconButton>
        )}
      </header>
      <div className="flex flex-col gap-2 pt-2 pr-3 pb-1 pl-[42px]">
        {view.phase !== "done" && (
          <StepActivityLine phase={view.phase} text={view.activity} />
        )}
        {view.notes.length > 0 && (
          <p className="flex items-start gap-[7px] rounded-[7px] bg-chrome px-[9px] py-1.5 text-label leading-[1.45]">
            <OrchestratorBadge size="2xs" className="mt-px" />
            <span>
              <span className="text-muted-foreground">
                Указание от оркестратора:{" "}
              </span>
              {quoteNotes(view.notes)}
            </span>
          </p>
        )}
        {done && (
          <>
            <p className="text-title leading-[1.6]">{view.summary}</p>
            <StepFiles files={view.files} />
          </>
        )}
      </div>
      <button
        type="button"
        onClick={() => openHistory(stepId)}
        className="mx-2 mt-0.5 mb-1.5 flex w-[calc(100%-16px)] cursor-pointer items-center gap-1.5 rounded-md py-1 pr-1.5 pl-[34px] text-left text-label text-muted-foreground hover:bg-hover"
      >
        <History aria-hidden className="size-[13px] stroke-[1.9]" />
        История агента · {traceSummary(view)}
        <ChevronRight aria-hidden className="size-3 stroke-[2.2]" />
      </button>
    </article>
  );
}

/** Линия параллельного этапа и отвод к карточке. */
function StageRail({ last }: { last: boolean }) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "absolute -top-[17px] -left-3 border-l-[1.5px] border-input",
          last ? "h-9" : "h-[calc(100%+17px)]"
        )}
      />
      <span
        aria-hidden
        className="absolute top-[19px] -left-3 w-[11px] border-t-[1.5px] border-input"
      />
    </>
  );
}

/** Параллельный этап: агенты работают одновременно, следующий узел ждёт всех. */
export function ParallelStage({
  id,
  stepIds,
}: {
  id: string;
  stepIds: string[];
}) {
  const context = useRunStore((state) => state.context);
  const run = useRunStore((state) => state.run);
  const columnIndex = parallelColumnOf(context, stepIds[0]!);
  const column = columnIndex === null ? null : context.columns[columnIndex];
  if (columnIndex === null || column?.kind !== "agents") {
    throw new Error(`Шаги ${stepIds.join(", ")} не параллельный этап`);
  }
  const count = primarySteps(context, columnIndex).length;
  const done = stepIds.filter(
    (stepId) => run.steps[stepId]?.status === "done"
  ).length;
  const progress =
    done === count
      ? `все ${count} готовы`
      : `готово ${done} из ${count} · ${nextColumnLabel(context, columnIndex)} ждёт всех`;

  return (
    <section
      id={id}
      aria-label={`Параллельно · ${stageLabel(column.stage)}`}
      className="flex flex-col gap-4"
    >
      <p className="-mb-2 ml-8 flex items-center gap-2 text-label text-muted-foreground">
        <span
          aria-hidden
          className="inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-hover"
        >
          <ParallelIcon className="size-[11px]" />
        </span>
        <span className="font-medium text-body-foreground">
          Параллельно · {stageLabel(column.stage, { named: true })}
        </span>
        <span aria-hidden>·</span>
        <span>{progress}</span>
      </p>
      {stepIds.map((stepId, index) => (
        <StepCard
          key={stepId}
          stepId={stepId}
          rail={index === stepIds.length - 1 ? "last" : "middle"}
        />
      ))}
    </section>
  );
}
