"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { type CSSProperties, useId } from "react";

import { SaveAsPresetIcon } from "@/components/icons";
import { PendingNote } from "@/components/pending-note";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { InspectorHeading } from "@/features/graph-editor/inspector/inspector-heading";
import type { AgentFlowNode } from "@/features/graph-editor/model/flow";
import { useEditorStore } from "@/features/graph-editor/store/editor-store-context";
import { presetQueries } from "@/features/presets/api";
import { AVATAR_PALETTE } from "@/lib/avatar";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "general", label: "Общее" },
  { value: "prompt", label: "Промпт и модель" },
  { value: "tools", label: "Инструменты" },
  { value: "behavior", label: "Поведение" },
] as const;

export function AgentInspector({ node }: { node: AgentFlowNode }) {
  const { data } = node;

  return (
    <div className="flex flex-col">
      <div className="px-4 pt-4 pb-3">
        <InspectorHeading
          title={data.name}
          subtitle={`агент · этап ${data.stageId}`}
          avatar={
            <EntityAvatar
              size="xl"
              initial={data.initial}
              color={data.avatar.color}
              tint={data.avatar.tint}
            />
          }
          actions={
            <>
              <IconButton label="Дублировать узел">
                <Copy />
              </IconButton>
              <IconButton label="Удалить узел" tooltipAlign="end">
                <Trash2 />
              </IconButton>
            </>
          }
        />
      </div>
      <Tabs defaultValue="general">
        <TabsList aria-label="Настройки агента">
          {TABS.map((tab) => (
            <TabsTab key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTab>
          ))}
        </TabsList>
        <TabsPanel value="general" className="flex flex-col gap-4 p-4">
          <GeneralTab node={node} />
        </TabsPanel>
        {TABS.slice(1).map((tab) => (
          <TabsPanel key={tab.value} value={tab.value}>
            <PendingNote />
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  );
}

function GeneralTab({ node }: { node: AgentFlowNode }) {
  const { id, data } = node;
  const updateAgent = useEditorStore((state) => state.updateAgent);
  const stages = useEditorStore((state) => state.stages);
  const fieldId = useId();

  return (
    <>
      <PresetField presetId={data.presetId} overrides={data.presetOverrides} />
      <Field label="Имя в чате" htmlFor={`${fieldId}-name`}>
        <Input
          id={`${fieldId}-name`}
          value={data.name}
          onChange={(event) => updateAgent(id, { name: event.target.value })}
        />
      </Field>
      <Field label="Роль" htmlFor={`${fieldId}-role`}>
        <Input
          id={`${fieldId}-role`}
          value={data.role}
          onChange={(event) => updateAgent(id, { role: event.target.value })}
        />
      </Field>
      <Field label="Цвет аватара">
        <RadioGroup<string>
          aria-label="Цвет аватара"
          value={data.avatar.color}
          onValueChange={(color) => {
            const swatch = AVATAR_PALETTE.find(
              (candidate) => candidate.avatar.color === color
            );
            if (swatch) updateAgent(id, { avatar: swatch.avatar });
          }}
          className="flex gap-2"
        >
          {AVATAR_PALETTE.map(({ label, avatar }) => (
            <Radio.Root
              key={avatar.color}
              value={avatar.color}
              aria-label={label}
              className="size-[22px] cursor-pointer rounded-full data-checked:shadow-[0_0_0_2px_var(--color-surface),0_0_0_3.5px_var(--swatch)]"
              style={
                {
                  backgroundColor: avatar.color,
                  "--swatch": avatar.color,
                } as CSSProperties
              }
            />
          ))}
        </RadioGroup>
      </Field>
      <Field label="Этап" htmlFor={`${fieldId}-stage`}>
        <NativeSelect
          id={`${fieldId}-stage`}
          value={data.stageId}
          onChange={(event) =>
            updateAgent(id, { stageId: Number(event.target.value) })
          }
        >
          {stages
            .filter((stage) => !stage.inFolderChat)
            .map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.id} · {stage.name}
              </option>
            ))}
        </NativeSelect>
      </Field>
    </>
  );
}

/** Пресет, из которого создан агент, и отличия от него. */
function PresetField({
  presetId,
  overrides,
}: {
  presetId: string;
  overrides: string[];
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presets.find((candidate) => candidate.id === presetId);
  const modified = overrides.length > 0;

  return (
    <Field label="Пресет">
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md border border-input bg-surface px-[9px] py-1.5 text-left text-body"
        >
          {preset && (
            <EntityAvatar
              size="xs"
              initial={preset.initial}
              color={preset.avatar.color}
              tint={preset.avatar.tint}
            />
          )}
          <span className="min-w-0 flex-1 truncate">
            {preset?.name ?? "Без пресета"}
          </span>
          <ChevronDown
            aria-hidden
            className="size-3.5 text-subtle-foreground"
          />
        </button>
        <IconButton label="Открыть пресет">
          <ArrowUpRight />
        </IconButton>
        {modified && (
          <IconButton label="Вернуть настройки пресета">
            <RotateCcw />
          </IconButton>
        )}
        <IconButton label="Сохранить как пресет" tooltipAlign="end">
          <SaveAsPresetIcon />
        </IconButton>
      </div>
      <span
        className={cn(
          "text-meta",
          modified ? "text-warning-foreground" : "text-subtle-foreground"
        )}
      >
        {modified
          ? `Изменено относительно пресета: ${overrides.join(", ")}`
          : "Совпадает с пресетом"}
      </span>
    </Field>
  );
}
