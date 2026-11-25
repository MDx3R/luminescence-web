"use client";

import { useSuspenseQueries, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useId, useState } from "react";

import { Icon } from "@/components/icon";
import { InspectorHeading } from "@/components/inspector-heading";
import { AvatarSwatches } from "@/components/ui/avatar-swatches";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { folderQueries } from "@/features/folders/api";
import { listChats } from "@/features/folders/tree";
import { presetQueries } from "@/features/presets/api";
import {
  PromptAndModelTab,
  ToolsTab,
} from "@/features/presets/components/preset-config-tabs";
import { useDuplicatePreset, usePresetUpdate } from "@/features/presets/hooks";
import { PRESET_CATEGORIES, type Preset } from "@/features/presets/model";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { CHAT_FORMS } from "@/lib/word-forms";
import { usePresetPanelsStore } from "@/stores/presets";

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
  const duplicatePreset = useDuplicatePreset();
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
            <Icon name="globe" size="md" />
          </IconButton>
          <IconButton
            label="Дублировать пресет"
            onClick={() => duplicatePreset(preset)}
          >
            <Icon name="copy" size="md" />
          </IconButton>
          <IconButton
            label="Закрыть пресет"
            tooltipAlign="end"
            onClick={closePreset}
          >
            <Icon name="close" size="md" />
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
        <NameInput id={`${fieldId}-name`} preset={preset} />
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
      <section aria-labelledby={`${fieldId}-usage`} className="flex flex-col">
        <h3
          id={`${fieldId}-usage`}
          className="text-label text-muted-foreground pb-0.5 font-normal"
        >
          Где используется
        </h3>
        <p className="text-meta text-subtle-foreground pb-1">
          Правка пресета не меняет уже начатых чатов
        </p>
        <Suspense>
          <PresetUsageList preset={preset} />
        </Suspense>
      </section>
    </>
  );
}

/**
 * Имя сохраняется на ходу, но пустым не бывает: пустое поле на время ввода
 * не трогает пресет, а при уходе возвращает прежнее имя.
 */
function NameInput({ id, preset }: { id: string; preset: Preset }) {
  const update = usePresetUpdate(preset.id);
  const [draft, setDraft] = useState(preset.name);

  return (
    <Input
      id={id}
      value={draft}
      onChange={(event) => {
        const name = event.target.value;
        setDraft(name);
        const trimmed = name.trim();
        if (trimmed) {
          update({ name: trimmed, initial: trimmed.charAt(0).toUpperCase() });
        }
      }}
      onBlur={() => setDraft(preset.name)}
    />
  );
}

const usageRowClassName =
  "flex items-center gap-2 border-b border-separator py-[7px]";

function PresetUsageList({ preset }: { preset: Preset }) {
  const [{ data: usage }, { data: tree }] = useSuspenseQueries({
    queries: [presetQueries.usage(preset.id), folderQueries.tree()],
  });
  // Удалённые в сайдбаре чаты здесь больше не показываются.
  const chatIds = new Set(listChats(tree).map((chat) => chat.id));
  const chatCount = usage.chatIds.filter((id) => chatIds.has(id)).length;
  const chatNote = preset.isDefault
    ? "пресет по умолчанию для новых чатов"
    : "начаты с этим пресетом";

  if (chatCount === 0) {
    return (
      <p className="text-label text-subtle-foreground py-[7px]">
        Пока нигде не используется
      </p>
    );
  }
  return (
    <ul className="flex flex-col">
      <li className={usageRowClassName}>
        <Icon
          name="chat"
          size="md"
          className="text-subtle-foreground shrink-0"
          aria-hidden
        />
        <UsageText title={formatCount(chatCount, CHAT_FORMS)} note={chatNote} />
      </li>
    </ul>
  );
}

function UsageText({ title, note }: { title: string; note: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-ui">{title}</span>
      <span className="text-caption text-subtle-foreground truncate">
        {note}
      </span>
    </span>
  );
}
