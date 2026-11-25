"use client";

import { Suspense, useId, useState } from "react";

import { Icon } from "@/components/icon";
import { Button } from "@/components/ui/button";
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
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { itemFace, itemKey, itemMeta } from "@/features/library/catalog";
import {
  createPreset,
  defaultName,
  presetCopySummary,
} from "@/features/library/create";
import { useLibraryCatalogs } from "@/features/library/hooks";
import {
  LIBRARY_AUTHOR,
  LIBRARY_SOURCE_LABEL,
  type LibraryPreset,
  type LibrarySource,
} from "@/features/library/model";
import { useAddPreset } from "@/features/presets/api";
import { useCreateDialogStore } from "@/stores/create-dialog";
import { useToastStore } from "@/stores/toast";

/** В окне создания шаблоны идут первыми: с них начинают чаще всего. */
const BASE_SOURCES = (["templates", "mine", "public"] as const).map(
  (value) => ({ value, label: LIBRARY_SOURCE_LABEL[value] })
);

/** Значение «пустого» варианта среди основ: у карточек таких id нет. */
const EMPTY_BASE = "empty";

/** Окно создания пресета: имя, описание и основа для копии. */
export function CreateDialog() {
  const open = useCreateDialogStore((state) => state.open);
  const closeCreate = useCreateDialogStore((state) => state.closeCreate);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) closeCreate();
      }}
    >
      <DialogContent className="max-h-[820px] w-[620px]">
        {open && (
          <Suspense
            fallback={
              <div className="flex h-40 items-center justify-center">
                <Spinner />
              </div>
            }
          >
            <CreateForm onDone={closeCreate} />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateForm({ onDone }: { onDone: () => void }) {
  const catalogs = useLibraryCatalogs();
  const addPreset = useAddPreset();
  const showToast = useToastStore((state) => state.showToast);
  const fieldId = useId();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [baseSource, setBaseSource] = useState<LibrarySource>("templates");
  const [baseKey, setBaseKey] = useState<string>(EMPTY_BASE);

  const catalog = catalogs[baseSource];
  // Свой опубликованный пресет копируется из «Мои», а не в виде публикации.
  const options = catalog.presets.filter(
    (item) => baseSource === "mine" || item.author !== null
  );
  const base = options.find((item) => itemKey(item) === baseKey) ?? null;
  const baseFace = base && itemFace(base);
  const fallbackName = defaultName(
    baseFace && { name: baseFace.name, source: baseSource }
  );
  const summary = presetCopySummary(base?.preset ?? null);

  const submit = () => {
    const finalName = name.trim() || fallbackName;
    const finalDescription = description.trim();
    addPreset(
      createPreset(base?.preset ?? null, {
        id: crypto.randomUUID(),
        name: finalName,
        description: finalDescription,
      })
    );
    const origin = !baseFace
      ? ""
      : finalName === baseFace.name
        ? " по шаблону"
        : ` из «${baseFace.name}»`;
    showToast(`Пресет «${finalName}» создан${origin}`);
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
        <DialogTitle className="text-heading flex-1">
          Новый пресет ассистента
        </DialogTitle>
        <IconButton label="Закрыть" tooltipAlign="end" render={<DialogClose />}>
          <Icon name="close" size="md" />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-[18px]">
        <Field size="mono" label="название" htmlFor={`${fieldId}-name`}>
          <Input
            id={`${fieldId}-name`}
            value={name}
            placeholder={fallbackName}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field size="mono" label="описание" htmlFor={`${fieldId}-description`}>
          <Textarea
            id={`${fieldId}-description`}
            value={description}
            placeholder={baseFace?.description ?? "Чем занимается ассистент"}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <section aria-label="Базовый шаблон" className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-caption text-subtle-foreground flex-1 font-mono font-normal">
              базовый шаблон
            </h3>
            <SegmentedControl
              label="Откуда взять шаблон"
              options={BASE_SOURCES}
              value={baseSource}
              onValueChange={(next) => {
                setBaseSource(next);
                setBaseKey(EMPTY_BASE);
              }}
              className="inline-flex rounded-[7px]"
            />
          </div>
          <RadioCardGroup
            label="Базовый шаблон"
            value={baseKey}
            onValueChange={setBaseKey}
            className="max-h-[300px] overflow-y-auto p-px"
          >
            <RadioCard value={EMPTY_BASE} dashed>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-ui font-medium">Пустой пресет</span>
                <span className="text-meta text-subtle-foreground">
                  Настроить всё с нуля
                </span>
              </span>
            </RadioCard>
            {options.map((item) => (
              <BaseOption key={itemKey(item)} item={item} />
            ))}
          </RadioCardGroup>
        </section>
        <section
          aria-label="Что будет скопировано"
          className="rounded-card border-separator bg-background flex flex-col gap-2 border px-3.5 py-3"
        >
          <h3 className="text-label font-semibold">{summary.title}</h3>
          <ul className="flex flex-col gap-2">
            {summary.lines.map((line) => (
              <li
                key={line}
                className="text-label flex items-start gap-[7px] leading-snug"
              >
                <Icon
                  name="check"
                  size="md"
                  className="shrink-0 text-success"
                  aria-hidden
                />
                {line}
              </li>
            ))}
          </ul>
          <p className="text-caption text-subtle-foreground leading-snug">
            {summary.note}
          </p>
        </section>
      </div>
      <footer className="border-separator bg-background flex shrink-0 items-center justify-end gap-2 border-t py-3 pr-4 pl-5">
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          type="submit"
          variant="primary"
          className="h-8 rounded-lg px-3.5 font-medium"
        >
          Создать пресет
        </Button>
      </footer>
    </form>
  );
}

/** Основа для копии: аватар, название, описание и состав. */
function BaseOption({ item }: { item: LibraryPreset }) {
  const face = itemFace(item);
  const author =
    item.author && item.author !== LIBRARY_AUTHOR ? ` · ${item.author}` : "";

  return (
    <RadioCard value={itemKey(item)}>
      <EntityAvatar
        size="sm"
        initial={face.initial}
        color={face.avatar.color}
        tint={face.avatar.tint}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-ui font-medium">{face.name}</span>
        <span className="text-meta text-muted-foreground truncate">
          {face.description}
        </span>
        <span className="text-micro text-subtle-foreground truncate font-mono">
          {itemMeta(item)}
          {author}
        </span>
      </span>
    </RadioCard>
  );
}
