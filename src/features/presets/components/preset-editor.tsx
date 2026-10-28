"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Copy, Globe, X } from "lucide-react";
import Link from "next/link";
import { Suspense, useId } from "react";

import { ChatIcon, GraphIcon } from "@/components/icons";
import { AvatarSwatches } from "@/components/ui/avatar-swatches";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { InspectorHeading } from "@/features/graph-editor/inspector/inspector-heading";
import { useCopyPreset } from "@/features/library/hooks";
import { presetQueries } from "@/features/presets/api";
import {
  PromptAndModelTab,
  ToolsTab,
} from "@/features/presets/components/preset-config-tabs";
import { usePresetUpdate } from "@/features/presets/hooks";
import { PRESET_CATEGORIES, type Preset } from "@/features/presets/model";
import { formatCount } from "@/lib/plural";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { CHAT_FORMS } from "@/lib/word-forms";
import { usePresetPanelsStore } from "@/stores/presets";

/** «Поведения» нет: оно есть только у агента в графе и в пресет не входит. */
const TABS = [
  { value: "general", label: "Общее" },
  { value: "prompt", label: "Промпт и модель" },
  { value: "tools", label: "Инструменты" },
] as const;

/** Панель справа от экрана: редактор пресета, правки сохраняются сразу. */
export function PresetPanel({ presetId }: { presetId: string }) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presets.find((candidate) => candidate.id === presetId);
  // Удаление пресета закрывает панель; пустой она бывает только на миг.
  if (!preset) return null;

  return (
    <aside
      aria-label={`Пресет «${preset.name}»`}
      className="flex h-full min-w-0 flex-col bg-surface"
    >
      <PresetEditor key={preset.id} preset={preset} />
    </aside>
  );
}

function PresetEditor({ preset }: { preset: Preset }) {
  return (
    <>
      <div className="px-4 pt-4 pb-3">
        <PresetHeading preset={preset} />
      </div>
      <Tabs defaultValue="general" className="flex min-h-0 flex-1 flex-col">
        <TabsList aria-label="Настройки пресета">
          {TABS.map((tab) => (
            <TabsTab key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTab>
          ))}
        </TabsList>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <TabsPanel value="general" className="flex flex-col gap-4 p-4">
            <GeneralTab preset={preset} />
          </TabsPanel>
          <TabsPanel value="prompt" className="flex flex-col gap-4 p-4">
            <PromptAndModelTab preset={preset} />
          </TabsPanel>
          <TabsPanel value="tools" className="flex flex-col gap-4 p-4">
            <ToolsTab preset={preset} />
          </TabsPanel>
        </div>
      </Tabs>
    </>
  );
}

function PresetHeading({ preset }: { preset: Preset }) {
  const openPublish = usePresetPanelsStore((state) => state.openPublish);
  const closePreset = usePresetPanelsStore((state) => state.closePreset);
  const copyPreset = useCopyPreset();
  const { publication } = preset;
  const publicationNote = !publication
    ? ""
    : publication.visibility === "link"
      ? " · по ссылке"
      : " · опубликован";

  return (
    <InspectorHeading
      title={preset.name}
      subtitle={`пресет · ${preset.category.toLowerCase()}${publicationNote}`}
      avatar={
        <EntityAvatar
          size="xl"
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
      }
      actions={
        <>
          <IconButton
            label={
              publication ? "Настройки публикации" : "Опубликовать в библиотеке"
            }
            onClick={() => openPublish(preset.id)}
            className={cn(publication && "text-accent hover:text-accent")}
          >
            <Globe />
          </IconButton>
          <IconButton
            label="Дублировать пресет"
            onClick={() =>
              copyPreset(
                preset,
                `${preset.name} (копия)`,
                `Создана копия «${preset.name}»`
              )
            }
          >
            <Copy />
          </IconButton>
          <IconButton
            label="Закрыть пресет"
            tooltipAlign="end"
            onClick={closePreset}
          >
            <X />
          </IconButton>
        </>
      }
    />
  );
}

function GeneralTab({ preset }: { preset: Preset }) {
  const update = usePresetUpdate(preset.id);
  const fieldId = useId();

  return (
    <>
      <Field label="Имя в чате" htmlFor={`${fieldId}-name`}>
        <Input
          id={`${fieldId}-name`}
          value={preset.name}
          onChange={(event) => {
            const name = event.target.value;
            update({
              name,
              initial: name.trim().charAt(0).toUpperCase() || preset.initial,
            });
          }}
        />
      </Field>
      <Field label="Роль" htmlFor={`${fieldId}-role`}>
        <Input
          id={`${fieldId}-role`}
          value={preset.role}
          onChange={(event) => update({ role: event.target.value })}
        />
      </Field>
      <Field label="Цвет аватара">
        <AvatarSwatches
          label="Цвет аватара"
          value={preset.avatar}
          onValueChange={(avatar) => update({ avatar })}
        />
      </Field>
      <Field label="Категория" htmlFor={`${fieldId}-category`}>
        <NativeSelect
          id={`${fieldId}-category`}
          value={preset.category}
          onChange={(event) => {
            const category = PRESET_CATEGORIES.find(
              (candidate) => candidate === event.target.value
            );
            if (category) update({ category });
          }}
        >
          {PRESET_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <section aria-label="Где используется" className="flex flex-col">
        <h3 className="pb-0.5 text-label font-normal text-muted-foreground">
          Где используется
        </h3>
        <p className="pb-1 text-meta text-subtle-foreground">
          Правка пресета не меняет уже созданных агентов и чатов
        </p>
        <Suspense>
          <PresetUsageList preset={preset} />
        </Suspense>
      </section>
    </>
  );
}

const usageRowClassName =
  "flex items-center gap-2 border-b border-separator py-[7px]";

function PresetUsageList({ preset }: { preset: Preset }) {
  const { data: usage } = useSuspenseQuery(presetQueries.usage(preset.id));
  const chatNote = preset.isDefault
    ? "пресет по умолчанию для новых чатов"
    : "начаты с этим пресетом";

  if (usage.agents.length === 0 && usage.chatCount === 0) {
    return (
      <p className="py-[7px] text-label text-subtle-foreground">
        Пока нигде не используется
      </p>
    );
  }
  return (
    <ul className="flex flex-col">
      {usage.agents.map((agent) => (
        <li key={`${agent.graphId}:${agent.agentName}`}>
          <Link
            href={routes.graph(agent.graphId)}
            className={cn(usageRowClassName, "hover:text-accent")}
          >
            <GraphIcon
              aria-hidden
              className="size-3.5 shrink-0 text-subtle-foreground"
            />
            <UsageText
              title={agent.graphName}
              note={`агент «${agent.agentName}»${agent.modified ? " · изменён" : ""}`}
            />
          </Link>
        </li>
      ))}
      {usage.chatCount > 0 && (
        <li className={usageRowClassName}>
          <ChatIcon
            aria-hidden
            className="size-3.5 shrink-0 text-subtle-foreground"
          />
          <UsageText
            title={formatCount(usage.chatCount, CHAT_FORMS)}
            note={chatNote}
          />
        </li>
      )}
    </ul>
  );
}

function UsageText({ title, note }: { title: string; note: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-ui">{title}</span>
      <span className="truncate text-caption text-subtle-foreground">
        {note}
      </span>
    </span>
  );
}
