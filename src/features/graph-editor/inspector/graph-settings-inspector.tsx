"use client";

import { Columns2, Lock, RotateCcw } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { AvatarSwatches } from "@/components/ui/avatar-swatches";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InspectorHeading } from "@/features/graph-editor/inspector/inspector-heading";
import { VersionCompareDialog } from "@/features/graph-editor/inspector/version-compare-dialog";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { useGraphSummary } from "@/features/graphs/hooks";
import type { GraphVisibility } from "@/features/graphs/model";
import {
  NOTES_CHOICES,
  OFF_GRAPH_CHOICES,
  ROUTE_CHOICES,
} from "@/features/graphs/orchestrator";
import { describeGraph } from "@/features/graphs/summary";
import { MODEL_OPTIONS, isModelChoice } from "@/features/models/catalog";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { RUN_FORMS } from "@/lib/word-forms";
import { useToastStore } from "@/stores/toast";

const VISIBILITY_OPTIONS = [
  { value: "private", label: "личный" },
  { value: "shared", label: "общий" },
] as const satisfies readonly { value: GraphVisibility; label: string }[];

/** Настройки графа: описание, вид, оркестратор запуска и версии. */
export function GraphSettingsInspector() {
  const graphId = useEditorStore((state) => state.graphId);
  const graphName = useEditorStore((state) => state.graphName);
  const avatar = useEditorStore((state) => state.avatar);
  const settings = useEditorStore((state) => state.settings);
  const setAvatar = useEditorStore((state) => state.setAvatar);
  const updateSettings = useEditorStore((state) => state.updateSettings);
  const summary = useGraphSummary(graphId);
  const fieldId = useId();

  return (
    <div className="flex flex-col gap-4 p-4">
      <InspectorHeading
        title={graphName}
        subtitle={summary ? `граф · ${describeGraph(summary)}` : "граф"}
      />
      <Field label="Описание" htmlFor={`${fieldId}-description`}>
        <Textarea
          id={`${fieldId}-description`}
          value={settings.description}
          onChange={(event) =>
            updateSettings({ description: event.target.value })
          }
          className="field-sizing-content min-h-[60px] text-ui"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Иконка и цвет">
          <AvatarSwatches
            label="Цвет графа"
            value={avatar}
            onValueChange={setAvatar}
            className="flex-wrap gap-1.5"
          />
        </Field>
        <Field label="Видимость">
          <SegmentedControl
            label="Видимость"
            options={VISIBILITY_OPTIONS}
            value={settings.visibility}
            onValueChange={(visibility) => updateSettings({ visibility })}
          />
        </Field>
      </div>
      <OrchestratorSection />
      <VersionsSection />
    </div>
  );
}

function SectionCaption({ children }: { children: ReactNode }) {
  return (
    <h4 className="font-mono text-caption font-normal text-subtle-foreground">
      {children}
    </h4>
  );
}

function OrchestratorSection() {
  const settings = useEditorStore((state) => state.settings);
  const updateSettings = useEditorStore((state) => state.updateSettings);
  const updateOrchestrator = useEditorStore(
    (state) => state.updateOrchestrator
  );
  const { orchestrator } = settings;
  const fieldId = useId();

  return (
    <section
      aria-label="Оркестратор запуска"
      className="flex flex-col gap-2.5 border-t border-separator pt-3"
    >
      <SectionCaption>оркестратор запуска</SectionCaption>
      <Field label="Модель" htmlFor={`${fieldId}-model`}>
        <NativeSelect
          id={`${fieldId}-model`}
          value={orchestrator.model}
          onChange={(event) => {
            if (isModelChoice(event.target.value)) {
              updateOrchestrator({ model: event.target.value });
            }
          }}
          className="text-ui"
        >
          {MODEL_OPTIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Что оркестратор может сам">
        <ul className="flex flex-col rounded-md border border-border text-label">
          <PermissionRow
            label="Вызывать агентов вне графа"
            choices={OFF_GRAPH_CHOICES}
            value={orchestrator.offGraphAgents}
            onChange={(offGraphAgents) =>
              updateOrchestrator({ offGraphAgents })
            }
          />
          <PermissionRow
            label="Менять маршрут, повторять и пропускать этапы"
            choices={ROUTE_CHOICES}
            value={orchestrator.route}
            onChange={(route) => updateOrchestrator({ route })}
          />
          <PermissionRow
            label="Передавать указания агентам"
            choices={NOTES_CHOICES}
            value={orchestrator.notes}
            onChange={(notes) => updateOrchestrator({ notes })}
          />
          <li className="border-t border-separator">
            <Tooltip>
              <TooltipTrigger
                render={<div />}
                className="flex items-center gap-2 rounded-b-md bg-inset px-[9px] py-1.5 text-muted-foreground"
              >
                <Lock
                  aria-hidden
                  className="size-3 shrink-0 stroke-2 text-warning-foreground"
                />
                <span className="flex-1">Проходить HILT</span>
                <span className="text-meta">только человек</span>
              </TooltipTrigger>
              <TooltipContent side="top">
                HILT и вопросы агентов решает только человек
              </TooltipContent>
            </Tooltip>
          </li>
        </ul>
      </Field>
      <Field
        label="Дополнительные инструкции"
        htmlFor={`${fieldId}-instructions`}
      >
        <Textarea
          id={`${fieldId}-instructions`}
          rows={3}
          value={orchestrator.instructions}
          onChange={(event) =>
            updateOrchestrator({ instructions: event.target.value })
          }
          className="bg-inset font-mono text-meta leading-relaxed"
        />
      </Field>
      <Field
        label="Бюджет запуска по умолчанию, ₽"
        htmlFor={`${fieldId}-budget`}
      >
        <Input
          id={`${fieldId}-budget`}
          type="number"
          min={0}
          inputMode="numeric"
          placeholder="без лимита"
          value={settings.budgetRub ?? ""}
          onChange={(event) => {
            // Пустое поле — без лимита; недописанное число поле не сбрасывает.
            if (event.target.value === "") {
              updateSettings({ budgetRub: null });
              return;
            }
            const budget = event.target.valueAsNumber;
            if (Number.isFinite(budget) && budget >= 0) {
              updateSettings({ budgetRub: budget });
            }
          }}
          className="text-ui"
        />
      </Field>
    </section>
  );
}

function PermissionRow<Value extends string>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  const id = useId();

  return (
    <li className="flex items-center gap-2 px-[9px] py-1.5 not-first:border-t not-first:border-separator">
      <label htmlFor={id} className="flex-1">
        {label}
      </label>
      <NativeSelect
        id={id}
        size="sm"
        value={value}
        onChange={(event) => {
          const choice = choices.find(
            (candidate) => candidate.value === event.target.value
          );
          if (choice) onChange(choice.value);
        }}
      >
        {choices.map((choice) => (
          <option key={choice.value} value={choice.value}>
            {choice.label}
          </option>
        ))}
      </NativeSelect>
    </li>
  );
}

/** Версии графа; несохранённые изменения — черновиком сверху. */
function VersionsSection() {
  const versions = useEditorStore((state) => state.versions);
  const snapshots = useEditorStore((state) => state.snapshots);
  const dirty = useEditorStore((state) => state.dirty);
  const restoreVersion = useEditorStore((state) => state.restoreVersion);
  const showToast = useToastStore((state) => state.showToast);
  const [comparing, setComparing] = useState<number | null>(null);
  const rows = [
    ...(dirty
      ? [
          {
            key: "draft",
            number: `v${(versions[0]?.number ?? 0) + 1}`,
            note: "Черновик",
            meta: "не сохранён · Ctrl+S — новая версия",
            current: true,
            version: null,
          },
        ]
      : []),
    ...versions.map((version, index) => ({
      key: String(version.number),
      number: `v${version.number}`,
      note: version.note,
      meta:
        version.runs > 0
          ? formatCount(version.runs, RUN_FORMS)
          : "нет запусков",
      current: !dirty && index === 0,
      version: version.number,
    })),
  ];

  const restore = (version: number) => {
    const undo = restoreVersion(version);
    if (undo) {
      showToast(`v${version} восстановлена в черновик`, {
        label: "Отменить",
        onSelect: undo,
      });
    }
  };

  return (
    <section aria-label="Версии" className="border-t border-separator pt-3">
      <SectionCaption>версии</SectionCaption>
      {rows.length === 0 && (
        <p className="pt-1.5 text-caption text-subtle-foreground">
          Ещё не сохранён · Ctrl+S — первая версия
        </p>
      )}
      <ol className="pt-1">
        {rows.map((row) => (
          <li
            key={row.key}
            aria-current={row.current ? "true" : undefined}
            className="flex items-center gap-2 border-b border-separator py-1.5"
          >
            <span
              className={cn(
                "w-[26px] shrink-0 font-mono text-label",
                row.current && "font-semibold"
              )}
            >
              {row.number}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-ui">{row.note}</span>
              <span className="text-caption text-subtle-foreground">
                {row.meta}
              </span>
            </span>
            {/* Сравнить и вернуть можно прошлую версию, если есть её содержимое. */}
            {!row.current && row.version !== null && snapshots[row.version] && (
              <>
                <IconButton
                  size="action"
                  label={`Сравнить ${row.number} с черновиком`}
                  tooltipAlign="end"
                  onClick={() => setComparing(row.version)}
                >
                  <Columns2 />
                </IconButton>
                <IconButton
                  size="action"
                  label={`Восстановить ${row.number} в черновик`}
                  tooltipAlign="end"
                  onClick={() => restore(row.version)}
                >
                  <RotateCcw />
                </IconButton>
              </>
            )}
          </li>
        ))}
      </ol>
      <VersionCompareDialog
        version={comparing}
        onRestore={restore}
        onClose={() => setComparing(null)}
      />
    </section>
  );
}
