"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, useId, useState } from "react";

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
import {
  itemFace,
  itemId,
  itemKey,
  itemMeta,
} from "@/features/library/catalog";
import {
  createPreset,
  defaultName,
  draftHref,
  graphCopySummary,
  presetCopySummary,
} from "@/features/library/create";
import { useLibraryCatalogs } from "@/features/library/hooks";
import {
  type CreateKind,
  LIBRARY_AUTHOR,
  LIBRARY_SOURCE_LABEL,
  type LibraryItem,
  type LibrarySource,
} from "@/features/library/model";
import { useAddPreset } from "@/features/presets/api";
import { useCreateDialogStore } from "@/stores/create-dialog";
import { useToastStore } from "@/stores/toast";

const KIND_OPTIONS = [
  { value: "graph", label: "Агент" },
  { value: "preset", label: "Пресет" },
] as const satisfies readonly { value: CreateKind; label: string }[];

/** В окне создания шаблоны идут первыми: с них начинают чаще всего. */
const BASE_SOURCES = (["templates", "mine", "public"] as const).map(
  (value) => ({ value, label: LIBRARY_SOURCE_LABEL[value] })
);

/** Значение «пустого» варианта среди основ: у карточек таких id нет. */
const EMPTY_BASE = "empty";

const COPY = {
  graph: {
    title: "Новый агент",
    descriptionPlaceholder: "Для какой работы этот агент",
    emptyName: "Пустой агент",
    emptyHint: "Собрать граф с нуля",
    submit: "Создать агента",
  },
  preset: {
    title: "Новый пресет ассистента",
    descriptionPlaceholder: "Чем занимается ассистент",
    emptyName: "Пустой пресет",
    emptyHint: "Настроить всё с нуля",
    submit: "Создать пресет",
  },
} as const;

/** Окно создания агента или пресета: имя, описание и основа для копии. */
export function CreateDialog() {
  const kind = useCreateDialogStore((state) => state.kind);
  const chooseKind = useCreateDialogStore((state) => state.chooseKind);
  const closeCreate = useCreateDialogStore((state) => state.closeCreate);

  return (
    <Dialog
      open={kind !== null}
      onOpenChange={(open) => {
        if (!open) closeCreate();
      }}
    >
      <DialogContent className="max-h-[820px] w-[620px]">
        {kind && (
          <Suspense
            fallback={
              <div className="flex h-40 items-center justify-center">
                <Spinner />
              </div>
            }
          >
            <CreateForm
              initialKind={kind}
              chooseKind={chooseKind}
              onDone={closeCreate}
            />
          </Suspense>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateForm({
  initialKind,
  chooseKind,
  onDone,
}: {
  initialKind: CreateKind;
  chooseKind: boolean;
  onDone: () => void;
}) {
  const catalogs = useLibraryCatalogs();
  const router = useRouter();
  const addPreset = useAddPreset();
  const showToast = useToastStore((state) => state.showToast);
  const fieldId = useId();
  const [kind, setKind] = useState(initialKind);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [baseSource, setBaseSource] = useState<LibrarySource>("templates");
  const [baseKey, setBaseKey] = useState<string>(EMPTY_BASE);

  const copy = COPY[kind];
  const catalog = catalogs[baseSource];
  // Свой опубликованный пресет копируется из «Мои», а не в виде публикации.
  const options: LibraryItem[] = (
    kind === "graph" ? catalog.graphs : catalog.presets
  ).filter((item) => baseSource === "mine" || item.author !== null);
  const base = options.find((item) => itemKey(item) === baseKey) ?? null;
  const baseFace = base && itemFace(base);
  const fallbackName = defaultName(
    kind,
    baseFace && { name: baseFace.name, source: baseSource }
  );
  const summary =
    kind === "graph"
      ? graphCopySummary(base?.kind === "graph" ? base.graph : null)
      : presetCopySummary(base?.kind === "preset" ? base.preset : null);

  const resetBase = () => setBaseKey(EMPTY_BASE);

  const submit = () => {
    const finalName = name.trim() || fallbackName;
    const finalDescription = description.trim();
    if (kind === "graph") {
      router.push(
        draftHref({
          base: base && { source: baseSource, id: itemId(base) },
          name: finalName,
          description: finalDescription,
        })
      );
    } else {
      addPreset(
        createPreset(base?.kind === "preset" ? base.preset : null, {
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
    }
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
      <header className="flex h-[52px] shrink-0 items-center gap-2 border-b border-separator pr-2.5 pl-5">
        <DialogTitle className="flex-1 text-heading">{copy.title}</DialogTitle>
        {chooseKind && (
          <SegmentedControl
            label="Что создать"
            options={KIND_OPTIONS}
            value={kind}
            onValueChange={(next) => {
              setKind(next);
              setBaseSource("templates");
              resetBase();
            }}
            size="md"
            className="inline-flex rounded-[7px]"
          />
        )}
        <IconButton
          label="Закрыть"
          tooltipAlign="end"
          render={<DialogClose />}
          className="ml-1.5"
        >
          <X />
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
            placeholder={baseFace?.description ?? copy.descriptionPlaceholder}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
        <section aria-label="Базовый шаблон" className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <h3 className="flex-1 font-mono text-caption font-normal text-subtle-foreground">
              базовый шаблон
            </h3>
            <SegmentedControl
              label="Откуда взять шаблон"
              options={BASE_SOURCES}
              value={baseSource}
              onValueChange={(next) => {
                setBaseSource(next);
                resetBase();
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
                <span className="text-ui font-medium">{copy.emptyName}</span>
                <span className="text-meta text-subtle-foreground">
                  {copy.emptyHint}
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
          className="flex flex-col gap-2 rounded-card border border-separator bg-background px-3.5 py-3"
        >
          <h3 className="text-label font-semibold">{summary.title}</h3>
          <ul className="flex flex-col gap-2">
            {summary.lines.map((line) => (
              <li
                key={line}
                className="flex items-start gap-[7px] text-label leading-snug"
              >
                <Check
                  aria-hidden
                  className="size-3.5 shrink-0 stroke-[2.2] text-success"
                />
                {line}
              </li>
            ))}
          </ul>
          <p className="text-caption leading-snug text-subtle-foreground">
            {summary.note}
          </p>
        </section>
      </div>
      <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-separator bg-background py-3 pr-4 pl-5">
        <DialogClose render={<Button className="h-8 rounded-lg" />}>
          Отмена
        </DialogClose>
        <Button
          type="submit"
          variant="primary"
          className="h-8 rounded-lg px-3.5 font-medium"
        >
          {copy.submit}
        </Button>
      </footer>
    </form>
  );
}

/** Основа для копии: аватар, название, описание и состав. */
function BaseOption({ item }: { item: LibraryItem }) {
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
        <span className="truncate text-meta text-muted-foreground">
          {face.description}
        </span>
        <span className="truncate font-mono text-micro text-subtle-foreground">
          {itemMeta(item)}
          {author}
        </span>
      </span>
    </RadioCard>
  );
}
