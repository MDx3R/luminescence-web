"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { Suspense, useId, useState } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
import { ChipRadioGroup } from "@/components/ui/chip-radio-group";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { Field } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { RadioCard, RadioCardGroup } from "@/components/ui/radio-card";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { presetQueries, useUpdatePreset } from "@/features/presets/api";
import { useUnpublishPreset } from "@/features/presets/hooks";
import {
  PRESET_CATEGORIES,
  type Preset,
  type Publication,
  type PublicationVisibility,
} from "@/features/presets/model";
import { usePresetPanelsStore } from "@/stores/presets";
import { useToastStore } from "@/stores/toast";

const VISIBILITY_OPTIONS = [
  {
    value: "public",
    label: "Общедоступный",
    description:
      "Виден всем в разделе «Общедоступные», его можно скопировать к себе",
  },
  {
    value: "link",
    label: "По ссылке",
    description: "Не виден в каталоге, открыть можно только по ссылке",
  },
] as const satisfies readonly {
  value: PublicationVisibility;
  label: string;
  description: string;
}[];

const CATEGORY_OPTIONS = PRESET_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

type PublicationForm = Omit<Publication, "copies">;

/** Публикация своего пресета: карточка в библиотеке и кто её видит. */
export function PublishDialog() {
  const publishingId = usePresetPanelsStore((state) => state.publishingId);
  const closePublish = usePresetPanelsStore((state) => state.closePublish);

  return (
    <Dialog
      open={publishingId !== null}
      onOpenChange={(open) => {
        if (!open) closePublish();
      }}
    >
      <DialogContent className="w-[500px]">
        {publishingId && (
          <Suspense>
            <PublishForm
              key={publishingId}
              presetId={publishingId}
              onDone={closePublish}
            />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
}

function initialForm(preset: Preset): PublicationForm {
  const { publication } = preset;
  return {
    visibility: publication?.visibility ?? "public",
    name: publication?.name ?? preset.name,
    description: publication?.description ?? preset.role,
    category: publication?.category ?? preset.category,
    showPrompt: publication?.showPrompt ?? true,
  };
}

function PublishForm({
  presetId,
  onDone,
}: {
  presetId: string;
  onDone: () => void;
}) {
  const { data: presets } = useSuspenseQuery(presetQueries.list());
  const preset = presets.find((candidate) => candidate.id === presetId);
  // Окно модальное, и пресет не удалить, пока оно открыто.
  if (!preset) return null;
  return <PublishFields preset={preset} onDone={onDone} />;
}

function PublishFields({
  preset,
  onDone,
}: {
  preset: Preset;
  onDone: () => void;
}) {
  const updatePreset = useUpdatePreset();
  const unpublishPreset = useUnpublishPreset();
  const showToast = useToastStore((state) => state.showToast);
  const [form, setForm] = useState(() => initialForm(preset));
  const fieldId = useId();
  const published = preset.publication !== undefined;
  const update = (patch: Partial<PublicationForm>) =>
    setForm((current) => ({ ...current, ...patch }));

  const submit = () => {
    const name = form.name.trim() || preset.name;
    updatePreset(preset.id, (current) => ({
      ...current,
      publication: {
        ...form,
        name,
        description: form.description.trim(),
        copies: current.publication?.copies ?? 0,
      },
    }));
    showToast(
      published ? "Публикация обновлена" : `«${name}» опубликован в библиотеке`
    );
    onDone();
  };

  const unpublish = () => {
    unpublishPreset(preset);
    onDone();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="flex min-h-0 flex-col"
    >
      <header className="border-separator flex h-[52px] shrink-0 items-center gap-2 border-b pr-2.5 pl-5">
        <EntityAvatar
          initial={preset.initial}
          color={preset.avatar.color}
          tint={preset.avatar.tint}
        />
        <DialogTitle className="text-heading flex-1">
          {published ? "Публикация пресета" : "Опубликовать пресет"}
        </DialogTitle>
        <IconButton label="Закрыть" tooltipAlign="end" render={<DialogClose />}>
          <Icon name="close" size="md" />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 py-[18px]">
        <Field
          size="mono"
          label="название в библиотеке"
          htmlFor={`${fieldId}-name`}
        >
          <Input
            id={`${fieldId}-name`}
            value={form.name}
            placeholder={preset.name}
            onChange={(event) => update({ name: event.target.value })}
          />
        </Field>
        <Field size="mono" label="описание" htmlFor={`${fieldId}-description`}>
          <Textarea
            id={`${fieldId}-description`}
            value={form.description}
            onChange={(event) => update({ description: event.target.value })}
          />
        </Field>
        <Field size="mono" label="категория">
          <ChipRadioGroup
            label="Категория"
            options={CATEGORY_OPTIONS}
            value={form.category}
            onValueChange={(category) => update({ category })}
          />
        </Field>
        <Field size="mono" label="кто видит">
          <RadioCardGroup
            label="Кто видит"
            value={form.visibility}
            onValueChange={(visibility) => update({ visibility })}
          >
            {VISIBILITY_OPTIONS.map((option) => (
              <RadioCard key={option.value} value={option.value}>
                <span className="flex flex-col gap-0.5">
                  <span className="text-ui font-medium">{option.label}</span>
                  <span className="text-caption text-subtle-foreground leading-snug">
                    {option.description}
                  </span>
                </span>
              </RadioCard>
            ))}
          </RadioCardGroup>
        </Field>
        <label className="-mx-2 flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-hover">
          <span className="flex flex-1 flex-col">
            <span className="text-ui">Показывать системный промпт</span>
            <span className="text-caption text-subtle-foreground">
              если скрыть, копии пресета работают так же, но промпт в них не
              виден
            </span>
          </span>
          <Switch
            checked={form.showPrompt}
            onCheckedChange={(showPrompt) => update({ showPrompt })}
          />
        </label>
        <p className="text-meta text-subtle-foreground leading-snug">
          Публикуется копия настроек на сегодня. Ваши следующие правки попадут в
          библиотеку только после «Обновить». Ключи интеграций и ваши источники
          не публикуются
        </p>
      </div>
      <footer className="border-separator bg-background flex shrink-0 items-center gap-2 border-t py-3 pr-4 pl-5">
        {published && (
          <Button
            variant="ghost"
            onClick={unpublish}
            className="h-8 rounded-lg px-2 text-danger hover:text-danger"
          >
            Снять с публикации
          </Button>
        )}
        <div className="flex-1" />
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          type="submit"
          variant="primary"
          className="h-8 rounded-lg px-3.5 font-medium"
        >
          {published ? "Обновить" : "Опубликовать"}
        </Button>
      </footer>
    </form>
  );
}
