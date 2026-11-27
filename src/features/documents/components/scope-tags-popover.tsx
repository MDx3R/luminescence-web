"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { Icon } from "@/components/icon";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ComposerChip } from "@/features/chats/components/composer-chip";
import {
  islandChipClassName,
  useIslandAnchor,
} from "@/features/documents/components/island";
import { sourceQueries, useUpdateSourceTags } from "@/features/sources/api";
import { TAG_TONE_CLASS } from "@/features/sources/components/tag-label";
import {
  describeScopesAndTags,
  scopesOfTags,
  toggleScopeTags,
} from "@/features/sources/scope-tags";
import { tagTone } from "@/features/sources/tags";
import { formatCount } from "@/lib/plural";
import { cn } from "@/lib/utils";
import { SCOPE_FORMS, TAG_FORMS } from "@/lib/word-forms";

/** Сколько подходящих тегов предлагать без поиска и с поиском. */
const SUGGESTED_TAGS = 3;
const MATCHED_TAGS = 6;

/**
 * Области знаний и теги источника. Применяются сразу и не создают версию:
 * меняется только, где ассистенты найдут источник.
 */
export function ScopeTagsPopover({
  sourceId,
  tags,
  suggestedScopeIds,
}: {
  sourceId: string;
  tags: string[];
  /** Области, которые ИИ предлагает по содержанию. */
  suggestedScopeIds: string[];
}) {
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const setTags = useUpdateSourceTags(sourceId);
  const anchor = useIslandAnchor();
  const inScopes = scopesOfTags(tags, scopes);
  const label = describeScopesAndTags(inScopes, tags);

  return (
    <Popover>
      <ComposerChip
        render={<PopoverTrigger />}
        aria-label={`Области знаний и теги: ${label}`}
        tooltip="Области знаний и теги"
        className={cn(islandChipClassName, "text-ink")}
      >
        <Icon name="sources" size="md" className="text-cite" />
        <span className="max-w-[190px] truncate">
          {inScopes.length === 0 && tags.length === 0 ? (
            "Без областей и тегов"
          ) : (
            <>
              {inScopes.slice(0, 2).map((scope, index) => (
                <span key={scope.id} className="text-cite">
                  {index > 0 ? ", " : ""}
                  {scope.name}
                </span>
              ))}
              {inScopes.length < 2 && tags.length > 0 && (
                <span className="text-accent-ink">
                  {inScopes.length > 0 ? " " : ""}
                  {tags
                    .slice(0, 2 - inScopes.length)
                    .map((tag) => `#${tag}`)
                    .join(" ")}
                  {inScopes.length + tags.length > 2
                    ? ` +${inScopes.length + tags.length - 2}`
                    : ""}
                </span>
              )}
              {inScopes.length >= 2 && inScopes.length + tags.length > 2 && (
                <span className="text-cite">
                  {` +${inScopes.length + tags.length - 2}`}
                </span>
              )}
            </>
          )}
        </span>
        <Icon
          name="chevron-down"
          size="sm"
          className="text-muted"
          aria-hidden
        />
      </ComposerChip>
      <PopoverContent
        anchor={anchor}
        side="top"
        align="center"
        className="rounded-card shadow-popover w-[360px] gap-3 p-3"
      >
        <div className="flex items-baseline gap-2">
          <PopoverTitle className="flex-1 text-ui">
            Области знаний и теги
          </PopoverTitle>
          <span className="text-caption text-subtle-foreground">
            {inScopes.length
              ? formatCount(inScopes.length, SCOPE_FORMS)
              : "без области"}{" "}
            · {tags.length ? formatCount(tags.length, TAG_FORMS) : "без тегов"}
          </span>
        </div>
        <ScopeChips
          tags={tags}
          suggestedScopeIds={suggestedScopeIds}
          onChange={setTags}
        />
        <TagEditor tags={tags} onChange={setTags} />
        <p className="text-caption text-subtle-foreground leading-[1.45]">
          Применяются сразу и не создают новую версию: меняется только, где
          ассистенты найдут этот источник
        </p>
      </PopoverContent>
    </Popover>
  );
}

type TagsProps = { tags: string[]; onChange: (tags: string[]) => void };

function ScopeChips({
  tags,
  suggestedScopeIds,
  onChange,
}: TagsProps & { suggestedScopeIds: string[] }) {
  const { data: scopes } = useSuspenseQuery(sourceQueries.scopes());
  const onIds = new Set(scopesOfTags(tags, scopes).map((scope) => scope.id));
  const hasSuggestion = suggestedScopeIds.some((id) => !onIds.has(id));

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline gap-2">
        <span className="text-caption text-subtle-foreground font-mono">
          области знаний
        </span>
        {hasSuggestion && (
          <span className="text-caption text-link">
            пунктир — предлагает ИИ по содержанию
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {scopes.map((scope) => {
          const on = onIds.has(scope.id);
          const suggested = !on && suggestedScopeIds.includes(scope.id);
          return (
            <button
              key={scope.id}
              type="button"
              role="checkbox"
              aria-checked={on}
              onClick={() => onChange(toggleScopeTags(tags, scope))}
              className={cn(
                "rounded text-meta inline-flex cursor-pointer items-center gap-1 border py-0.5 pr-2 pl-1.5",
                on
                  ? "border-label-blue-border bg-label-blue-soft text-label-blue"
                  : suggested
                    ? "border-accent-border text-link border-dashed bg-surface"
                    : "border-border-strong bg-surface hover:bg-hover"
              )}
            >
              {on ? (
                <Icon name="check" size="md" aria-hidden />
              ) : suggested ? (
                <Icon name="sparkles" size="md" className="text-accent" />
              ) : (
                <Icon name="plus" size="md" className="text-edge" aria-hidden />
              )}
              {scope.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Теги источника: чипы с крестиком, поле с подсказками из словаря. */
function TagEditor({ tags, onChange }: TagsProps) {
  const { data: library } = useSuspenseQuery(sourceQueries.tags());
  const [query, setQuery] = useState("");
  const typed = query.trim().toLowerCase();
  const suggestions = library
    .filter((tag) => !tags.includes(tag) && (!typed || tag.includes(typed)))
    .slice(0, typed ? MATCHED_TAGS : SUGGESTED_TAGS);
  const canCreate =
    !!typed && !library.includes(typed) && !tags.includes(typed);

  function add(tag: string) {
    if (!tags.includes(tag)) onChange([...tags, tag]);
    setQuery("");
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-caption text-subtle-foreground font-mono">
        теги
      </span>
      <div className="border-input focus-within:border-accent-border flex flex-wrap items-center gap-1 rounded-[7px] border bg-surface px-1.5 py-[5px]">
        {tags.map((tag) => (
          <span
            key={tag}
            className={cn(
              "rounded text-micro inline-flex items-center gap-px py-px pl-1.5 font-mono",
              TAG_TONE_CLASS[tagTone(tag)]
            )}
          >
            {tag}
            <button
              type="button"
              aria-label={`Убрать тег ${tag}`}
              onClick={() => onChange(tags.filter((item) => item !== tag))}
              className="inline-flex size-4 cursor-pointer items-center justify-center opacity-70 hover:opacity-100"
            >
              <Icon name="close" size="md" aria-hidden />
            </button>
          </span>
        ))}
        <label className="min-w-[100px] flex-1">
          <span className="sr-only">Добавить тег</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && typed) {
                event.preventDefault();
                add(typed);
              }
            }}
            placeholder="добавить тег…"
            className="text-caption placeholder:text-subtle-foreground w-full bg-transparent p-0.5 font-mono outline-none"
          />
        </label>
      </div>
      {(suggestions.length > 0 || canCreate) && (
        <div className="flex flex-wrap items-center gap-1">
          {suggestions.length > 0 && (
            <span className="text-caption text-subtle-foreground">
              подходят:
            </span>
          )}
          {suggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => add(tag)}
              className="rounded border-input text-micro text-muted-foreground cursor-pointer border border-dashed px-1.5 py-px font-mono hover:bg-hover"
            >
              + {tag}
            </button>
          ))}
          {canCreate && (
            <button
              type="button"
              onClick={() => add(typed)}
              className="rounded text-caption text-link cursor-pointer px-1.5 py-px hover:bg-hover"
            >
              + новый тег «{typed}»
            </button>
          )}
        </div>
      )}
    </div>
  );
}
