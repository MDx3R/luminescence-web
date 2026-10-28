"use client";

import { Globe, Lock, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogSheet,
  DialogTitle,
} from "@/components/ui/dialog";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { IconButton } from "@/components/ui/icon-button";
import { describeGraphShape, summarizeGraph } from "@/features/graphs/summary";
import {
  authorTitle,
  formatCopies,
  itemFace,
  itemKind,
} from "@/features/library/catalog";
import type { ItemAction } from "@/features/library/hooks";
import type {
  LibraryGraph,
  LibraryItem,
  LibraryPreset,
  LibrarySource,
} from "@/features/library/model";
import { getModelOption } from "@/features/models/catalog";
import { CONTEXT_LABEL, REASONING_LABEL } from "@/features/presets/model";
import { ASSISTANT_TOOLS } from "@/features/presets/tools";
import { formatParameter } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Просмотр карточки справа: всё о пресете или агенте без редактора. */
export function LibrarySheet({
  item,
  source,
  actions,
  onClose,
}: {
  item: LibraryItem | null;
  source: LibrarySource;
  actions: ItemAction[];
  onClose: () => void;
}) {
  return (
    <Dialog
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogSheet className="w-[440px]">
        {item && <SheetBody item={item} source={source} actions={actions} />}
      </DialogSheet>
    </Dialog>
  );
}

function SheetBody({
  item,
  source,
  actions,
}: {
  item: LibraryItem;
  source: LibrarySource;
  actions: ItemAction[];
}) {
  const face = itemFace(item);
  const publication =
    source === "mine" && item.kind === "preset"
      ? item.preset.publication
      : undefined;

  return (
    <>
      <header className="flex items-center gap-3 border-b border-separator py-[18px] pr-3 pl-5">
        <EntityAvatar
          size="2xl"
          initial={face.initial}
          color={face.avatar.color}
          tint={face.avatar.tint}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <DialogTitle className="text-[15px]">{face.name}</DialogTitle>
          <span className="font-mono text-micro text-subtle-foreground">
            {itemKind(item)}
          </span>
        </span>
        <IconButton label="Закрыть" tooltipAlign="end" render={<DialogClose />}>
          <X />
        </IconButton>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-5 pt-4 pb-5">
        <div className="flex flex-col gap-1.5">
          <p className="text-body leading-normal">{face.description}</p>
          <p className="flex flex-wrap items-center gap-2 text-meta text-subtle-foreground">
            <span>{authorTitle(item)}</span>
            {item.copies > 0 && (
              <>
                <span aria-hidden>·</span>
                <span>{formatCopies(item.copies)}</span>
              </>
            )}
            {publication && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1 text-link">
                  <Globe aria-hidden className="size-[11px] stroke-[1.8]" />
                  {publication.visibility === "link"
                    ? "по ссылке"
                    : "опубликован"}
                </span>
              </>
            )}
          </p>
        </div>
        {item.kind === "preset" ? (
          <PresetDetails item={item} />
        ) : (
          <GraphDetails item={item} />
        )}
      </div>
      <footer className="flex flex-wrap gap-2 border-t border-separator bg-background px-5 py-3">
        {actions.map((action, index) => (
          <SheetAction
            key={action.label}
            action={action}
            primary={index === 0}
          />
        ))}
      </footer>
    </>
  );
}

function SheetSection({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="font-mono text-caption font-normal text-subtle-foreground">
        {caption}
      </h3>
      {children}
    </section>
  );
}

const listRowClassName =
  "flex items-center gap-2 rounded-[7px] border border-separator px-2.5 py-1.5 text-ui";

function PresetDetails({ item }: { item: LibraryPreset }) {
  const { preset } = item;
  const { config } = preset;
  const settings = [
    ["Модель", getModelOption(preset.model).name],
    ["Температура", formatParameter(config.temperature)],
    ["Глубина рассуждений", REASONING_LABEL[config.reasoning]],
    ["Контекст", CONTEXT_LABEL[config.context]],
  ] as const;

  return (
    <>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-ui">
        {settings.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-subtle-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <SheetSection caption="инструменты">
        {config.tools.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {config.tools.map((tool) => (
              <li key={tool} className={listRowClassName}>
                <span
                  aria-hidden
                  className="size-1.5 shrink-0 rounded-full bg-success"
                />
                <span className="flex-1 font-mono text-meta">{tool}</span>
                <span className="text-caption text-subtle-foreground">
                  {ASSISTANT_TOOLS[tool]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-label text-subtle-foreground">
            Только базовые: чтение и правка файлов, вопрос пользователю
          </p>
        )}
      </SheetSection>
      <SheetSection caption="системный промпт">
        {preset.promptHidden ? (
          <p className="flex items-start gap-2 rounded-lg border border-dashed border-input bg-background px-3 py-2.5 text-label leading-normal text-muted-foreground">
            <Lock
              aria-hidden
              className="mt-0.5 size-3.5 shrink-0 stroke-[1.8]"
            />
            Автор скрыл промпт. Копия будет работать так же, но промпт в ней
            останется скрытым
          </p>
        ) : (
          <p
            className={cn(
              "rounded-lg border border-separator bg-background px-3 py-2.5 font-mono text-meta leading-relaxed whitespace-pre-wrap",
              config.systemPrompt
                ? "text-body-foreground"
                : "text-subtle-foreground"
            )}
          >
            {config.systemPrompt || "Промпт пока пуст"}
          </p>
        )}
      </SheetSection>
    </>
  );
}

function GraphDetails({ item }: { item: LibraryGraph }) {
  const { graph } = item;

  return (
    <SheetSection
      caption={`этапы · ${describeGraphShape(summarizeGraph(graph))}`}
    >
      <ol className="flex flex-col gap-1.5">
        {graph.stages.map((stage, index) => (
          <li key={stage.id} className={cn(listRowClassName, "gap-2.5")}>
            <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-separator text-caption text-muted-foreground">
              {index + 1}
            </span>
            {stage.name}
          </li>
        ))}
      </ol>
    </SheetSection>
  );
}

function SheetAction({
  action,
  primary,
}: {
  action: ItemAction;
  primary: boolean;
}) {
  const variant = primary ? "primary" : "outline";
  const className = "h-8 rounded-lg font-medium";

  return action.href ? (
    <Link
      href={action.href}
      className={cn(buttonVariants({ variant }), className)}
    >
      {action.label}
    </Link>
  ) : action.onSelect ? (
    // Копия или публикация закрывают просмотр, как переход в редактор.
    <DialogClose
      render={<Button variant={variant} className={className} />}
      onClick={action.onSelect}
    >
      {action.label}
    </DialogClose>
  ) : (
    <Button variant={variant} className={className}>
      {action.label}
    </Button>
  );
}
