"use client";

import { ChevronDown, ChevronRight, X } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { MoreToggle, useCollapsedList } from "@/components/ui/more-toggle";
import { SearchField } from "@/components/ui/search-field";
import type { SourceSelection } from "@/features/chats/model";
import {
  selectedSources,
  selectionReasons,
  withoutExtension,
} from "@/features/chats/source-selection";
import type { SelectionItem } from "@/features/chats/store/chat-store";
import { useChatStore } from "@/features/chats/store/chat-store-context";
import { isInScope } from "@/features/sources/filter";
import type { KnowledgeScope, Source } from "@/features/sources/model";
import { cn } from "@/lib/utils";

/** Сколько строк списка видно до «Показать ещё». */
const VISIBLE_ROWS = 5;
/** Сколько тегов видно до «+ ещё N»: два ряда окна. */
const VISIBLE_TAGS = 4;

/**
 * Выбор «Выбранные»: области знаний, теги и документы. Выбор объединяется,
 * документ, попавший через область или тег, отмечен промежуточным флажком.
 */
export function SelectionEditor({
  sources,
  scopes,
  tags,
}: {
  sources: Source[];
  scopes: KnowledgeScope[];
  tags: string[];
}) {
  const selection = useChatStore((state) => state.sources);
  const toggleItem = useChatStore((state) => state.toggleSelectionItem);
  const [query, setQuery] = useState("");
  const [onlyMatched, setOnlyMatched] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<GroupId, boolean>>({
    scopes: true,
    tags: true,
    sources: true,
  });
  const groupProps = (id: GroupId) => ({
    open: openGroups[id],
    onOpenChange: (open: boolean) =>
      setOpenGroups((groups) => ({ ...groups, [id]: open })),
  });

  const matches = (text: string) =>
    text.toLowerCase().includes(query.trim().toLowerCase());
  const matched = selectedSources(sources, selection, scopes);
  const searching = query.trim() !== "";

  const chips = selectionChips(selection, scopes, sources);
  const scopeRows = scopes.filter((scope) => matches(scope.name));
  const tagRows = tags.filter(matches);
  const sourceRows = sources.filter(
    (source) =>
      matches(source.name) && (!onlyMatched || matched.includes(source))
  );

  const groupMeta = (picked: number, total: number, verb: string) =>
    picked > 0 ? `${verb} ${picked} из ${total}` : String(total);

  return (
    <div className="flex min-h-0 shrink flex-col">
      <div className="flex shrink-0 flex-col gap-2 px-3 pt-2.5 pb-2">
        {chips.length > 0 ? (
          <ul aria-label="Выбрано" className="flex flex-wrap gap-1">
            {chips.map((chip) => (
              <li
                key={chip.key}
                className={cn(
                  "inline-flex max-w-full items-center gap-1 rounded-md py-0.5 pr-[3px] pl-[7px] text-meta",
                  chip.className
                )}
              >
                <span className="truncate">{chip.label}</span>
                <button
                  type="button"
                  aria-label={chip.removeLabel}
                  onClick={() => toggleItem(chip.item)}
                  className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded"
                >
                  <X aria-hidden className="size-2.5 stroke-3" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-label leading-[1.45] text-subtle-foreground">
            Отметьте области знаний, теги или отдельные документы. Выбор
            объединяется: источник подходит, если он попадает под любой пункт.
          </p>
        )}
        <SearchField
          label="Найти область, тег или документ"
          placeholder="Найти область, тег или документ"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="py-[5px]"
        />
      </div>
      <div className="flex max-h-[330px] min-h-0 shrink flex-col gap-1.5 overflow-y-auto px-1.5 pb-2">
        <Group
          {...groupProps("scopes")}
          title="Области знаний"
          meta={groupMeta(selection.scopeIds.length, scopes.length, "выбрано")}
          empty={scopeRows.length === 0}
        >
          <CollapsedRows items={scopeRows} showAll={searching}>
            {(scope) => (
              <CheckRow
                key={scope.id}
                label={scope.name}
                count={
                  sources.filter((source) => isInScope(source, scope)).length
                }
                checked={selection.scopeIds.includes(scope.id)}
                onToggle={() => toggleItem({ kind: "scope", id: scope.id })}
              />
            )}
          </CollapsedRows>
        </Group>
        <Group
          {...groupProps("tags")}
          title="Теги"
          meta={groupMeta(selection.tags.length, tags.length, "выбрано")}
          empty={tagRows.length === 0}
        >
          <TagChips
            tags={tagRows}
            selected={selection.tags}
            showAll={searching}
            onToggle={(tag) => toggleItem({ kind: "tag", tag })}
          />
        </Group>
        <Group
          {...groupProps("sources")}
          title="Документы"
          meta={groupMeta(matched.length, sources.length, "попало")}
          empty={sourceRows.length === 0}
          emptyText={
            onlyMatched
              ? "Пока ни один документ не попал в выбор"
              : "Ничего не найдено"
          }
          action={
            <button
              type="button"
              aria-pressed={onlyMatched}
              onClick={() => {
                setOnlyMatched(!onlyMatched);
                // Отфильтрованный список должен быть виден сразу.
                groupProps("sources").onOpenChange(true);
              }}
              className={cn(
                "h-[22px] shrink-0 cursor-pointer rounded-[5px] border border-border-strong px-[7px] text-caption text-muted-foreground hover:bg-hover",
                onlyMatched && "border-accent-border bg-accent-soft text-link"
              )}
            >
              только попавшие
            </button>
          }
        >
          <CollapsedRows items={sourceRows} showAll={searching}>
            {(source) => {
              const picked = selection.sourceIds.includes(source.id);
              const reasons = selectionReasons(source, selection, scopes);
              return (
                <CheckRow
                  key={source.id}
                  label={source.name}
                  note={
                    picked
                      ? "выбран вручную"
                      : reasons.length > 0
                        ? `через ${reasons.join(", ")}`
                        : source.tags.map((tag) => `#${tag}`).join(" ")
                  }
                  checked={picked}
                  implied={!picked && reasons.length > 0}
                  onToggle={() => toggleItem({ kind: "source", id: source.id })}
                />
              );
            }}
          </CollapsedRows>
        </Group>
      </div>
    </div>
  );
}

type SelectionChip = {
  key: string;
  label: string;
  removeLabel: string;
  className: string;
  item: SelectionItem;
};

function selectionChips(
  selection: SourceSelection,
  scopes: KnowledgeScope[],
  sources: Source[]
): SelectionChip[] {
  return [
    ...scopes
      .filter((scope) => selection.scopeIds.includes(scope.id))
      .map((scope) => ({
        key: `scope:${scope.id}`,
        label: scope.name,
        removeLabel: `Убрать ${scope.name}`,
        className: "bg-label-blue-soft text-label-blue",
        item: { kind: "scope", id: scope.id } as const,
      })),
    ...selection.tags.map((tag) => ({
      key: `tag:${tag}`,
      label: `#${tag}`,
      removeLabel: `Убрать тег ${tag}`,
      className: "bg-accent-soft font-mono text-link",
      item: { kind: "tag", tag } as const,
    })),
    ...sources
      .filter((source) => selection.sourceIds.includes(source.id))
      .map((source) => ({
        key: `source:${source.id}`,
        label: withoutExtension(source.name),
        removeLabel: `Убрать ${source.name}`,
        className: "bg-separator text-foreground",
        item: { kind: "source", id: source.id } as const,
      })),
  ];
}

type GroupId = "scopes" | "tags" | "sources";

function Group({
  open,
  onOpenChange,
  title,
  meta,
  empty,
  emptyText = "Ничего не найдено",
  action,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  meta: string;
  empty: boolean;
  emptyText?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const bodyId = useId();

  return (
    <section className="flex shrink-0 flex-col gap-px">
      <div className="flex items-center gap-1 pr-0.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onOpenChange(!open)}
          className="flex flex-1 cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-[5px] text-left hover:bg-hover"
        >
          <ChevronRight
            aria-hidden
            className={cn(
              "size-3.5 text-muted-foreground transition-transform",
              open && "rotate-90"
            )}
          />
          <span className="text-label font-semibold">{title}</span>
          <span className="text-caption text-subtle-foreground">{meta}</span>
        </button>
        {action}
      </div>
      {open && (
        <div id={bodyId} className="flex flex-col gap-px">
          {empty ? (
            <p className="pt-0.5 pr-2 pb-1 pl-[26px] text-label text-subtle-foreground">
              {emptyText}
            </p>
          ) : (
            children
          )}
        </div>
      )}
    </section>
  );
}

/** Первые строки списка и «Показать ещё N»; при поиске видно всё. */
function CollapsedRows<Item>({
  items,
  showAll,
  children,
}: {
  items: Item[];
  showAll: boolean;
  children: (item: Item) => ReactNode;
}) {
  const { shown, hidden, open, toggle } = useCollapsedList(
    items,
    showAll ? items.length : VISIBLE_ROWS
  );

  return (
    <>
      {shown.map(children)}
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className="flex cursor-pointer items-center gap-2 rounded-md py-1 pr-2 pl-[26px] text-left text-label text-muted-foreground hover:bg-hover"
        >
          <span className="inline-flex size-3.5 items-center justify-center">
            <ChevronDown
              aria-hidden
              className={cn("size-3", open && "rotate-180")}
            />
          </span>
          {open ? "Свернуть" : `Показать ещё ${hidden}`}
        </button>
      )}
    </>
  );
}

function CheckRow({
  label,
  note,
  count,
  checked,
  implied = false,
  onToggle,
}: {
  label: string;
  note?: string;
  count?: number;
  checked: boolean;
  /** Попал в выбор через другой пункт. */
  implied?: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md py-[5px] pr-2 pl-[26px] text-ui hover:bg-hover">
      <Checkbox
        checked={checked}
        indeterminate={implied}
        onCheckedChange={onToggle}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{label}</span>
        {note && (
          <span className="truncate text-caption text-subtle-foreground">
            {note}
          </span>
        )}
      </span>
      {count !== undefined && (
        <span className="text-caption text-subtle-foreground">{count}</span>
      )}
    </label>
  );
}

function TagChips({
  tags,
  selected,
  showAll,
  onToggle,
}: {
  tags: string[];
  selected: string[];
  showAll: boolean;
  onToggle: (tag: string) => void;
}) {
  const { shown, hidden, open, toggle } = useCollapsedList(
    tags,
    showAll ? tags.length : VISIBLE_TAGS
  );

  return (
    <div className="flex flex-wrap gap-1 pt-0.5 pr-2 pb-1 pl-[26px]">
      {shown.map((tag) => {
        const on = selected.includes(tag);
        return (
          <button
            key={tag}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(tag)}
            className={cn(
              "cursor-pointer rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-micro text-muted-foreground",
              on && "border-accent-border bg-accent-soft text-link"
            )}
          >
            {tag}
          </button>
        );
      })}
      <MoreToggle hidden={hidden} open={open} onToggle={toggle} />
    </div>
  );
}
